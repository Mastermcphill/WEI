import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Returns the authenticated accountId, or null when used behind OptionalJwtAuthGuard with no
// token present. Never returns a full user object — controllers that need profile fields fetch
// them explicitly through IdentityService, keeping "what's in the JWT" minimal on purpose.
export const CurrentAccount = createParamDecorator((_: unknown, ctx: ExecutionContext): string | null => {
  const request = ctx.switchToHttp().getRequest();
  return request.user?.accountId ?? null;
});
