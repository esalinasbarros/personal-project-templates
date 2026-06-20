import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Permission } from '../common/authorization/permissions.js';

// Every endpoint here requires the manage:roles permission.
@Permissions(Permission.ManageRoles)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  list() {
    return this.rolesService.list();
  }

  // Declared before ':name' so it isn't captured as a role name.
  @Get('permissions')
  availablePermissions() {
    return this.rolesService.availablePermissions();
  }

  @Get(':name')
  getOne(@Param('name') name: string) {
    return this.rolesService.getByName(name);
  }

  @Post()
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Patch(':name')
  update(@Param('name') name: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(name, dto);
  }

  @Delete(':name')
  @HttpCode(HttpStatus.OK)
  remove(@Param('name') name: string) {
    return this.rolesService.remove(name);
  }

  @Post(':name/assign/:userId')
  @HttpCode(HttpStatus.OK)
  assign(@Param('name') name: string, @Param('userId') userId: string) {
    return this.rolesService.assignToUser(name, userId);
  }

  @Delete(':name/assign/:userId')
  @HttpCode(HttpStatus.OK)
  unassign(@Param('name') name: string, @Param('userId') userId: string) {
    return this.rolesService.removeFromUser(name, userId);
  }
}
