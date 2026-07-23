import { IsEnum, IsString, MinLength } from 'class-validator';
import { CoopMembershipStatus } from '@prisma/client';

// eventType is always 'AdminActionTaken' for this route — an admin manually driving a
// transition (drop, mark received, threshold exception) is exactly what that event type is for;
// the other two event types (CoopTurnReached, CoopItemDelivered) fire from automated paths
// (checkThresholdCrossed, a future delivery-confirmation webhook) that don't go through here.
export class TransitionMembershipDto {
  @IsEnum(CoopMembershipStatus)
  to!: CoopMembershipStatus;

  @IsString()
  @MinLength(1)
  reason!: string;
}
