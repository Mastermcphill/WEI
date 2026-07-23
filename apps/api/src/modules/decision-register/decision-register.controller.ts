import { Controller, Get, Param } from '@nestjs/common';
import { DecisionRegisterService } from './decision-register.service';

// Public, unauthenticated — same transparency posture as the Trust Ledger (Article III/V):
// governance reasoning is exactly the kind of thing that stays visible, even though the people
// affected by individual cases stay private.
@Controller('decision-register')
export class DecisionRegisterController {
  constructor(private readonly decisions: DecisionRegisterService) {}

  @Get()
  list() {
    return this.decisions.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.decisions.get(id);
  }
}
