import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  // Carry an optional invitation token through the OAuth round-trip as `state`,
  // so the callback knows whether this is a login or an invitation accept.
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    const { invitation, name, slug, tenant } = req.query;

    let payload: Record<string, unknown> | null = null;
    if (typeof invitation === 'string' && invitation) {
      payload = { invitation };
    } else if (typeof name === 'string' && typeof slug === 'string') {
      payload = { signup: { name, slug } };
    } else if (typeof tenant === 'string' && tenant) {
      payload = { tenant };
    }

    if (!payload) return {};
    return {
      state: Buffer.from(JSON.stringify(payload)).toString('base64url'),
    };
  }
}
