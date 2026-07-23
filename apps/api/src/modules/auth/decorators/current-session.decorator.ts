import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// The RefreshSession id (JWT `sid` claim) behind the current request — needed only by logout.
export const CurrentSession = createParamDecorator((_: unknown, ctx: ExecutionContext): string | null => {
  const request = ctx.switchToHttp().getRequest();
  return request.user?.sessionId ?? null;
});
