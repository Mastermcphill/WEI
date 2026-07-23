import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { DecisionStatus, DecisionTier } from '@prisma/client';

// Owns FounderDecision (Volume 2 Part F). Append-only by convention here and by DB grant in
// production (docs/is_discoverable.sql's REVOKE UPDATE/DELETE pattern should be extended to
// founder_decisions the same way it already covers domain_events — not yet done, tracked as a
// backlog item). There is deliberately no `update()` method — revisiting a decision means
// calling `log()` again with a new id and `supersede()`-ing the old one.
@Injectable()
export class DecisionRegisterService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: {
    id: string;
    title: string;
    status: DecisionStatus;
    tier: DecisionTier;
    decision: string;
    background?: string;
    problemSolved?: string;
    alternativesConsidered?: string;
    reasonAlternativesRejected?: string;
    affectedModules: string[];
    futureReviewCriteria?: string;
  }) {
    const existing = await this.prisma.founderDecision.findUnique({ where: { id: input.id } });
    if (existing) {
      throw new ConflictException(`Decision ${input.id} already logged — log a new entry and supersede it instead`);
    }
    return this.prisma.founderDecision.create({ data: input });
  }

  // Marks an old entry as superseded by a new one. Still doesn't mutate the old entry's
  // substance (title/decision/reasoning stay exactly as originally logged) — only records the
  // forward pointer, matching Volume 2 Part E's "history stays visible, not edited away."
  async supersede(oldId: string, newId: string) {
    const newEntry = await this.prisma.founderDecision.findUnique({ where: { id: newId } });
    if (!newEntry) {
      throw new ConflictException(`Cannot supersede with ${newId} — that decision hasn't been logged yet`);
    }
    return this.prisma.founderDecision.update({
      where: { id: oldId },
      data: { supersededByDecisionId: newId, status: DecisionStatus.superseded },
    });
  }

  async list() {
    return this.prisma.founderDecision.findMany({ orderBy: { id: 'asc' } });
  }

  async get(id: string) {
    return this.prisma.founderDecision.findUniqueOrThrow({ where: { id } });
  }
}
