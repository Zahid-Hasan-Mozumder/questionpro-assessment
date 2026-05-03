import { Controller, Post, Get, Body, Res, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, InviteAdminDto, JoinAdminDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto, AuthResponseDto, RegisterUserDto, RevokeAccountDto } from './dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Authorize, GetUser } from './decorators';
import type { User } from './interfaces';
import { RoleEnum } from 'src/common/enums';
import { RefreshTokenGuard } from './guards';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  @ApiOperation({ summary: 'Login for both Admin and User' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return {
      message: result.message,
      admin: result.admin,
      user: result.user,
    };
  }

  @Post('register')
  @ApiOperation({ summary: 'User registration' })
  async register(@Body() dto: RegisterUserDto) {
    return this.authService.userRegister(dto);
  }

  @Post('invite')
  @Authorize(RoleEnum.ADMIN)
  @ApiOperation({ summary: 'Send admin invitation' })
  async invite(@Body() dto: InviteAdminDto) {
    return this.authService.sendInvitation(dto.email);
  }

  @Post('join')
  @ApiOperation({ summary: 'Join as admin' })
  async join(@Body() dto: JoinAdminDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.joinAsAdmin(dto);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { message: result.message };
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies['refreshToken'];
    if (!refreshToken) throw new UnauthorizedException('No refresh token found');
    
    const tokens = await this.authService.refreshTokens(refreshToken);
    this.setCookies(res, tokens.accessToken, tokens.refreshToken);
    return { message: 'Tokens refreshed' };
  }

  @Post('logout')
  @Authorize(RoleEnum.ADMIN, RoleEnum.USER)
  @ApiOperation({ summary: 'Logout admin' })
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return { message: 'Logged out successfully' };
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Forgot password' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email, dto.role);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Post('change-password')
  @Authorize(RoleEnum.ADMIN, RoleEnum.USER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password (logged in)' })
  async changePassword(@GetUser() user: User, @Body() dto: ChangePasswordDto, @Req() req: any) {
    return this.authService.changePassword(user.id, user.role as RoleEnum, dto);
  }

  @Post('revoke')
  @Authorize(RoleEnum.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke account (Admin only)' })
  async revoke(@Body() dto: RevokeAccountDto) {
    return this.authService.revokeAccount(dto.id, dto.role);
  }
  
  @Get('me')
  @Authorize()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Return user profile' })
  async getMe(@GetUser() user: User) {
    return user;
  }

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 mins
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }
}
