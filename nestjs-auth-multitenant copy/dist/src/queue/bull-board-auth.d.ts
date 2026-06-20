import { ConfigService } from '@nestjs/config';
import type { Request, Response, NextFunction } from 'express';
export declare function createBullBoardAuth(config: ConfigService): (_req: Request, _res: Response, next: NextFunction) => void;
