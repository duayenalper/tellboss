import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { SessionGuard } from '../identity/session.guard'
import { CatalogService } from './catalog.service'

type Authed = Request & {
  staffSession?: {
    staffUser: {
      memberships: Array<{ organizationId: string; venueId: string | null }>
    }
  }
}

@Controller('v1')
@UseGuards(SessionGuard)
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  @Get('venues/:venueId/menu/published-items')
  async listPublished(
    @Param('venueId') venueId: string,
    @Req() req: Authed,
  ) {
    return this.catalog.listPublishedItems(venueId, this.orgId(req, venueId))
  }

  @Patch('venues/:venueId/menu/items/:itemId/availability')
  async setAvailable(
    @Param('venueId') venueId: string,
    @Param('itemId') itemId: string,
    @Body() body: { available?: boolean },
    @Req() req: Authed,
  ) {
    const result = await this.catalog.setItemAvailable(
      venueId,
      this.orgId(req, venueId),
      itemId,
      body?.available === true,
    )
    return {
      ok: true,
      item: {
        id: result.item.id,
        name: result.item.name,
        available: result.item.available,
      },
      revision: result.snapshot.revision,
      contentChecksum: result.snapshot.contentChecksum,
    }
  }

  private orgId(req: Authed, venueId: string) {
    const memberships = req.staffSession?.staffUser.memberships ?? []
    const hit = memberships.find((m) => m.venueId === venueId || m.venueId == null)
    if (!hit) throw new UnauthorizedException('no_membership')
    return hit.organizationId
  }
}
