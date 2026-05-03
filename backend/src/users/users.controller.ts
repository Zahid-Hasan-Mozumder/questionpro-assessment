import { Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { Authorize } from '../auth/decorators';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { QueryUserDto, QueryAdminDto } from './dto';
import { RoleEnum } from '../common/enums';

@ApiTags('User Management (Admin Only)')
@ApiBearerAuth()
@Authorize(RoleEnum.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('admins')
  @ApiOperation({ summary: 'List all administrative accounts' })
  @ApiResponse({ status: 200, description: 'Return paginated list of admins' })
  findAllAdmins(@Query() query: QueryAdminDto) {
    return this.usersService.findAllAdmins(query);
  }

  @Get()
  @ApiOperation({ summary: 'List all users' })
  findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single user details' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Deactivate/Activate a user' })
  toggleStatus(@Param('id') id: string) {
    return this.usersService.toggleStatus(id);
  }

  @Patch(':id/revoke')
  @ApiOperation({ summary: 'Revoke all tokens for a user' })
  revoke(@Param('id') id: string) {
    return this.usersService.revokeTokens(id);
  }
}
