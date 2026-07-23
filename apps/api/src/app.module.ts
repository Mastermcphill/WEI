import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './common/common.module';
import { DiscoverabilityModule } from './modules/discoverability/discoverability.module';
import { AuthModule } from './modules/auth/auth.module';
import { IdentityModule } from './modules/identity/identity.module';
import { CasesModule } from './modules/cases/cases.module';
import { VerificationModule } from './modules/verification/verification.module';
import { FundingModule } from './modules/funding/funding.module';
import { CoopPoolsModule } from './modules/coop-pools/coop-pools.module';
import { TrustLedgerModule } from './modules/trust-ledger/trust-ledger.module';
import { OpportunityHubModule } from './modules/opportunity-hub/opportunity-hub.module';
import { ImpactFundModule } from './modules/impact-fund/impact-fund.module';
import { DecisionRegisterModule } from './modules/decision-register/decision-register.module';
import { RiskEngineModule } from './modules/risk-engine/risk-engine.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CirclesModule } from './modules/circles/circles.module';
import { LeaderboardsModule } from './modules/leaderboards/leaderboards.module';

// One backend, two clients (Volume 3 §1). Module boundaries below mirror the ones named in
// Volume 3 §1's stack recommendation exactly: Identity, Cases, Funding, Verification,
// Reputation (folded into Identity), Payments (folded into Funding). Auth is an
// engineering-default addition, now backed by a real WEI_FOUNDATION decision (Volume 1.2 §1,
// WEI-DEC-0001). OpportunityHub, ImpactFund, DecisionRegister, RiskEngine, Notifications were
// added per founder decisions across this session to build now rather than document-only.
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CommonModule,
    DiscoverabilityModule,
    AuthModule,
    IdentityModule,
    NotificationsModule,
    CasesModule,
    VerificationModule,
    FundingModule,
    CoopPoolsModule,
    TrustLedgerModule,
    OpportunityHubModule,
    ImpactFundModule,
    DecisionRegisterModule,
    RiskEngineModule,
    CirclesModule,
    LeaderboardsModule,
  ],
})
export class AppModule {}
