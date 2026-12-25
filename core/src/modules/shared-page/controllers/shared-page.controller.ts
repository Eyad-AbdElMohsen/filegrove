import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { PublicAccess } from '../../auth/decorators/public-access.decorator.js';
import { SharedPageService } from '../services/shared-page.service.js';

/**
 * The page for links, such as `/shared#share=<token>`. Browsers never send the
 * part after `#`, so the token stays out of every log.
 */
@ApiExcludeController()
@Controller('shared')
@PublicAccess()
export class SharedPageController {
  constructor(private readonly sharedPageService: SharedPageService) {}

  @Get()
  async sendPage(
    @Req() { path }: Request,
    @Res() response: Response,
  ): Promise<void> {
    // The page finds its files, and core, next to its own address.
    if (path.endsWith('/')) {
      response.redirect('../shared');

      return;
    }

    await this.sharedPageService.sendPage(response);
  }

  @Get(':name')
  sendAsset(
    @Param('name') name: string,
    @Res() response: Response,
  ): Promise<void> {
    return this.sharedPageService.sendAsset(response, name);
  }
}
