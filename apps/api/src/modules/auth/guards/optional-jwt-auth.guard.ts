import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// For endpoints where visibility depends on the viewer but anonymous viewing is allowed
// (e.g. a public case page, an org profile) — Volume 1's visibility matrix is evaluated per
// viewer, and "no viewer" (anonymous) is itself a valid viewer context, not an error.
// Never blocks the request; just populates `req.user` when a valid token is present.
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any) {
    return user ?? null;
  }

  canActivate(context: ExecutionContext) {
    return super.canActivate(context) as any;
  }
}
