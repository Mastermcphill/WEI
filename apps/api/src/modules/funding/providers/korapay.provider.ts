import { createHmac, timingSafeEqual } from 'crypto';

// Adapted from a prior project's korapay.provider.ts (same author, MIT-equivalent internal
// reuse) — the charge/verify/refund/disburse shape and HMAC webhook verification with
// timingSafeEqual are unchanged; trimmed the generic ProviderDisbursementInput/Result types down
// to WEI's own inline shapes since there's no multi-provider registry here (Volume 3 §10 founder
// decision: Korapay only at launch, no redundancy).

type ProviderFetch = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown>; text(): Promise<string> }>;

export interface KorapayInitializeInput {
  readonly amount: number;
  readonly currency?: string;
  readonly reference: string;
  readonly email: string;
  readonly callbackUrl?: string;
  readonly webhookUrl?: string;
  readonly metadata?: Record<string, unknown>;
}

export interface KorapayDisburseInput {
  readonly reference: string;
  readonly amount: number;
  readonly currency?: string;
  readonly bankCode: string;
  readonly accountNumber: string;
  readonly accountName?: string;
  readonly email?: string;
  readonly narration?: string;
}

export type KorapayTransferStatus = 'success' | 'pending' | 'failed';

export interface KorapayProviderOptions {
  readonly secretKey?: string;
  readonly baseUrl?: string;
  readonly fetch?: ProviderFetch;
}

export class KorapayProvider {
  constructor(private readonly options: KorapayProviderOptions = {}) {}

  // Charge init — Contribution flow (donor pays into a case/category-fund/pool/auction, Vol.3 §5).
  async initializeTransaction(input: KorapayInitializeInput) {
    const secretKey = this.secretKey();
    const reference = this.requiredText(input.reference, 'Korapay reference');
    const email = this.requiredText(input.email, 'Korapay customer email');
    const currency = (input.currency || 'NGN').trim().toUpperCase();
    const metadata = this.safeMetadata(input.metadata);

    const requestBody = {
      amount: this.toMajorAmount(input.amount),
      currency,
      reference,
      ...(input.callbackUrl ? { redirect_url: input.callbackUrl } : {}),
      ...(input.webhookUrl ? { notification_url: input.webhookUrl } : {}),
      ...(metadata ? { metadata } : {}),
      customer: { email },
    };

    const response = await this.fetchImpl()(`${this.baseUrl()}/api/v1/charges/initialize`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    const body = await this.parseResponse(response);
    const data = this.recordValue(body, 'data');
    const checkoutUrl = this.stringValue(data, 'checkout_url');

    if (!response.ok || !this.booleanValue(body, 'status') || !checkoutUrl) {
      throw new Error(
        `Korapay initialize failed (${response.status}): ${this.stringValue(body, 'message') || 'provider rejected request'}`,
      );
    }

    return Object.freeze({
      provider: 'korapay' as const,
      reference,
      providerReference: this.stringValue(data, 'reference') || reference,
      checkoutUrl,
      currency,
      amount: input.amount,
    });
  }

  async verifyTransaction(reference: string) {
    const safeReference = encodeURIComponent(this.requiredText(reference, 'Korapay reference'));
    const response = await this.fetchImpl()(`${this.baseUrl()}/api/v1/charges/${safeReference}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${this.secretKey()}`, 'Content-Type': 'application/json' },
    });
    return this.parseResponse(response);
  }

  async createRefund(input: { transaction: string; amount?: number; reason?: string }) {
    const requestBody = {
      payment_reference: this.requiredText(input.transaction, 'Korapay refund transaction'),
      ...(typeof input.amount === 'number' ? { amount: this.toMajorAmount(input.amount) } : {}),
      ...(input.reason ? { reason: input.reason } : {}),
    };
    const response = await this.fetchImpl()(`${this.baseUrl()}/api/v1/refunds/initiate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.secretKey()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    return this.parseResponse(response);
  }

  // Disbursement — a Payout to an institution/marketplace-partner/recipient bank (Vol.3 §5).
  // `reference` is Korapay's own idempotency key: replaying it returns the existing transaction
  // instead of double-sending, which is exactly the guarantee WEI's "money never gets lost or
  // duplicated" requirement needs — do not generate a fresh reference on retry.
  async disburse(input: KorapayDisburseInput): Promise<{ status: KorapayTransferStatus; providerReference: string; raw: unknown }> {
    const reference = this.requiredText(input.reference, 'Korapay disbursement reference');
    const currency = (input.currency || 'NGN').trim().toUpperCase();

    const response = await this.fetchImpl()(`${this.baseUrl()}/api/v1/transactions/disburse`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.secretKey()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference,
        destination: {
          type: 'bank_account',
          amount: this.toMajorAmount(input.amount),
          currency,
          ...(input.narration ? { narration: input.narration.slice(0, 120) } : {}),
          bank_account: {
            bank: this.requiredText(input.bankCode, 'Korapay bank code'),
            account: this.requiredText(input.accountNumber, 'Korapay account number'),
          },
          customer: {
            ...(input.accountName ? { name: input.accountName.slice(0, 120) } : {}),
            ...(input.email ? { email: input.email } : {}),
          },
        },
      }),
    });
    const body = await this.parseResponse(response);
    const data = this.recordValue(body, 'data');
    if (!response.ok || !this.booleanValue(body, 'status')) {
      throw new Error(
        `Korapay disbursement failed (${response.status}): ${this.stringValue(body, 'message') || 'provider rejected request'}`,
      );
    }
    return {
      status: this.normalizeTransferStatus(this.stringValue(data, 'status')),
      providerReference: this.stringValue(data, 'reference') || reference,
      raw: body,
    };
  }

  private normalizeTransferStatus(status?: string): KorapayTransferStatus {
    const value = (status || '').toLowerCase();
    if (value === 'success' || value === 'completed') return 'success';
    if (value === 'failed' || value === 'reversed' || value === 'expired') return 'failed';
    return 'pending';
  }

  // Webhook signature verification — this is the code path FundingService's webhook controller
  // MUST call before trusting any webhook body (Vol.3 §5 reconciliation depends on this being
  // correct). timingSafeEqual guards against timing side-channel attacks on the comparison.
  verifyWebhookSignature(input: { payload: Buffer | string | Record<string, unknown>; signature?: string | string[]; secret: string }): boolean {
    const signature = this.normalizeSignature(input.signature);
    if (!signature || !input.secret) return false;
    return this.safeCompare(signature, this.computeSignature(input.payload, input.secret));
  }

  private computeSignature(payload: Buffer | string | Record<string, unknown>, secret: string): string {
    return createHmac('sha256', secret).update(this.serializeDataPayload(payload)).digest('hex');
  }

  private serializeDataPayload(payload: Buffer | string | Record<string, unknown>): Buffer | string {
    if (Buffer.isBuffer(payload) || typeof payload === 'string') return payload;
    const candidate = this.isRecord((payload as Record<string, unknown>).data)
      ? (payload as Record<string, unknown>).data
      : payload;
    return JSON.stringify(candidate);
  }

  private normalizeSignature(signature?: string | string[]): string | undefined {
    const value = Array.isArray(signature) ? signature[0] : signature;
    return value ? value.trim().toLowerCase().replace(/^sha256=/, '') : undefined;
  }

  private safeCompare(received: string, expected: string): boolean {
    try {
      const receivedBuffer = Buffer.from(received, 'hex');
      const expectedBuffer = Buffer.from(expected, 'hex');
      return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
    } catch {
      return false;
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private secretKey(): string {
    const key = this.options.secretKey || process.env.KORAPAY_SECRET_KEY;
    if (!key || !key.trim()) throw new Error('KORAPAY_SECRET_KEY is required');
    return key.trim();
  }

  private baseUrl(): string {
    return (this.options.baseUrl || process.env.KORAPAY_BASE_URL || 'https://api.korapay.com/merchant').replace(/\/+$/, '');
  }

  private fetchImpl(): ProviderFetch {
    const fetchImpl = this.options.fetch || (globalThis as any).fetch;
    if (typeof fetchImpl !== 'function') throw new Error('A fetch implementation is required for live Korapay execution');
    return fetchImpl as ProviderFetch;
  }

  private toMajorAmount(amount: number): number {
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('Korapay amount must be a positive number');
    return Math.round(amount * 100) / 100;
  }

  private requiredText(value: unknown, label: string): string {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) throw new Error(`${label} is required`);
    return text;
  }

  private safeMetadata(value: unknown): Record<string, unknown> | undefined {
    if (!this.isRecord(value)) return undefined;
    const entries = Object.entries(value)
      .filter(([key, v]) => /^[A-Za-z0-9-]{1,20}$/.test(key) && v !== undefined && v !== null && typeof v !== 'object')
      .slice(0, 5);
    return entries.length ? Object.fromEntries(entries) : undefined;
  }

  private async parseResponse(response: Awaited<ReturnType<ProviderFetch>>): Promise<Record<string, unknown>> {
    try {
      const parsed = await response.json();
      return this.isRecord(parsed) ? parsed : {};
    } catch {
      return { status: false, message: await response.text().catch(() => '') };
    }
  }

  private recordValue(value: unknown, key: string): Record<string, unknown> | undefined {
    return this.isRecord(value) && this.isRecord((value as Record<string, unknown>)[key])
      ? ((value as Record<string, unknown>)[key] as Record<string, unknown>)
      : undefined;
  }

  private stringValue(value: unknown, key: string): string | undefined {
    if (!this.isRecord(value)) return undefined;
    const candidate = value[key];
    return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : undefined;
  }

  private booleanValue(value: unknown, key: string): boolean | undefined {
    return this.isRecord(value) && typeof value[key] === 'boolean' ? (value[key] as boolean) : undefined;
  }
}
