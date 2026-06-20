import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Permission } from '../common/authorization/permissions.js';

// Managing invitations requires the invite:users permission. Accepting an
// invitation is unauthenticated and lives on the auth controller.
@Permissions(Permission.InviteUsers)
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Get()
  list() {
    return this.invitations.list();
  }

  @Post()
  create(
    @Body() dto: CreateInvitationDto,
    @CurrentUser('id') invitedById: string,
  ) {
    return this.invitations.create(dto, invitedById);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  revoke(@Param('id') id: string) {
    return this.invitations.revoke(id);
  }
}
