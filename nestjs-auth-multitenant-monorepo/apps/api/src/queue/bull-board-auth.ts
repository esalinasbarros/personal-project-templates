import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const logger = new Logger('BullBoard');

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/**
 * HTTP Basic Auth for the Bull Board dashboard. The board mounts as raw Express
 * routes that bypass the app's Nest guards, so it gets its own guard here.
 * Enforced when `BULL_BOARD_USER` / `BULL_BOARD_PASSWORD` are set; otherwise the
 * dashboard is left open for local dev (with a startup warning).
 */
export function createBullBoardAuth(config: ConfigService) {
  const user = config.get<string>('BULL_BOARD_USER');
  const password = config.get<string>('BULL_BOARD_PASSWORD');

  if (!user || !password) {
    logger.warn(
      'Bull Board is UNPROTECTED — set BULL_BOARD_USER and BULL_BOARD_PASSWORD to require login.',
    );
    return (_req: Request, _res: Response, next: NextFunction) => next();
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization ?? '';
    const [scheme, encoded] = header.split(' ');

    if (scheme === 'Basic' && encoded) {
      const [name, pass] = Buffer.from(encoded, 'base64').toString().split(':');
      if (name && pass && safeEqual(name, user) && safeEqual(pass, password)) {
        next();
        return;
      }
    }

    res
      .set('WWW-Authenticate', 'Basic realm="Bull Board"')
      .status(401)
      .send('Authentication required');
  };
}
