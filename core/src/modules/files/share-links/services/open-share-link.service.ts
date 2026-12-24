import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import type { OpenShareLinkDto } from '../dtos/open-share-link.dto.js';
import { ShareLink } from '../entities/share-link.entity.js';
import type { Visit } from '../types/visit.type.js';
import { createShareLinkNotFoundException } from '../utilities/create-share-link-not-found-exception.utility.js';
import { matchesPassword } from '../utilities/matches-password.utility.js';
import { ActiveShareLinksService } from './active-share-links.service.js';
import { ShareLinkTokensService } from './share-link-tokens.service.js';
import { VisitorTokensService } from './visitor-tokens.service.js';

@Injectable()
export class OpenShareLinkService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly shareLinkTokensService: ShareLinkTokensService,
    private readonly activeShareLinksService: ActiveShareLinksService,
    private readonly visitorTokensService: VisitorTokensService,
  ) {}

  async open({ token, password }: OpenShareLinkDto): Promise<Visit> {
    const shareLinkId = this.shareLinkTokensService.readShareLinkId(token);

    if (!shareLinkId) {
      throw createShareLinkNotFoundException();
    }

    const { shareLink, node } = await this.findActive(shareLinkId);

    if (shareLink.passwordHash) {
      await this.checkPassword(password, shareLink.passwordHash);
    }

    return {
      shareLink,
      node,
      visitorToken: await this.visitorTokensService.issue(shareLink),
    };
  }

  private findActive(
    shareLinkId: string,
  ): Promise<Pick<Visit, 'shareLink' | 'node'>> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const shareLink = await manager.findOneBy(ShareLink, { id: shareLinkId });

      if (!shareLink) {
        throw createShareLinkNotFoundException();
      }

      const activeIds = await this.activeShareLinksService.findActiveIds(
        manager,
        [shareLink],
      );

      if (!activeIds.has(shareLinkId)) {
        throw createShareLinkNotFoundException();
      }

      const node = await manager.findOneByOrFail(Node, {
        id: shareLink.nodeId,
      });

      return { shareLink, node };
    });
  }

  private async checkPassword(
    password: string | undefined,
    passwordHash: string,
  ): Promise<void> {
    if (password === undefined) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.PasswordRequired,
        'The link needs a password.',
      );
    }

    if (!(await matchesPassword(password, passwordHash))) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.WrongPassword,
        'The password is wrong.',
      );
    }
  }
}
