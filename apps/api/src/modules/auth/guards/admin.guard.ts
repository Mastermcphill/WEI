import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ADMIN_ROLES } from '@wei/contracts';
import { PrismaService } from '../../../common/prisma.service';

// Applied AFTER JwtAuthGuard (so req.user.accountId is already set). Checks
// Credential.adminRole against @wei/contracts' ADMIN_ROLES — the single source of truth for
// which role strings are valid, shared with any future admin-app client. Volume 3 §10 founder
// decision: single admin role at launch, so today this just checks "is any admin role set," but
// the shape supports per-role guards (`@AdminRoles('fraud_reviewer')`) once roles are split out.
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accountId: string | undefined = request.user?.accountId;
    if (!accountId) throw new ForbiddenException('Admin access required');

    const credential = await this.prisma.credential.findUnique({
      where: { accountId },
      select: { adminRole: true },
    });
    if (!credential?.adminRole || !ADMIN_ROLES.includes(credential.adminRole as any)) {
      throw new ForbiddenException('Admin access required');
    }
    return true;
  }
}
