import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { ShareLink } from '../entities/share-link.entity.js';
import type { VisitorTokenPayload } from '../types/visitor-token-payload.type.js';

/** Tokens that show a visitor has opened a link, with its password if any. */
@Injectable()
export class VisitorTokensService {
  constructor(private readonly jwtService: JwtService) {}

  issue({ id, version }: ShareLink): Promise<string> {
    const payload: VisitorTokenPayload = { sub: id, version };

    return this.jwtService.signAsync(payload);
  }

  async read(token: string | undefined): Promise<VisitorTokenPayload | null> {
    if (!token) {
      return null;
    }

    try {
      return await this.jwtService.verifyAsync<VisitorTokenPayload>(token);
    } catch {
      return null;
    }
  }
}
