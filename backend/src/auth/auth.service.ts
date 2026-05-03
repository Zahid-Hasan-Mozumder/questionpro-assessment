import { Injectable, UnauthorizedException, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { JoinAdminDto } from './dto/join-admin.dto';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { RegisterUserDto } from './dto/register-user.dto';
import { RoleEnum } from 'src/common/enums';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
  ) { }

  async login(dto: LoginDto) {
    try {
      let account;
      if (dto.role === RoleEnum.ADMIN) {
        account = await this.prisma.admin.findUnique({
          where: { email: dto.email },
        });
      } else if (dto.role === RoleEnum.USER) {
        account = await this.prisma.user.findUnique({
          where: { email: dto.email },
        });
      }

      if (!account || !account.isActive) {
        throw new UnauthorizedException('Invalid credentials or inactive account');
      }

      const isPasswordValid = await bcrypt.compare(dto.password, account.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const tokens = await this.generateTokens(account.id, account.email, dto.role);
      
      const response: any = { message: 'Login successful', ...tokens };
      if (dto.role === RoleEnum.ADMIN) {
        response.admin = {
          id: account.id,
          email: account.email,
          firstName: account.firstName,
          lastName: account.lastName,
        };
      } else {
        response.user = {
          id: account.id,
          email: account.email,
          firstName: account.firstName,
          lastName: account.lastName,
        };
      }

      return response;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException('Login failed');
    }
  }

  async userRegister(dto: RegisterUserDto) {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (existingUser) {
        throw new BadRequestException('Email already registered');
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);

      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          firstName: dto.firstName,
          lastName: dto.lastName,
          password: hashedPassword,
          isActive: true,
        },
      });

      return { message: 'User registered successfully', userId: user.id };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Registration failed');
    }
  }

  async validateAccessToken(userId: string, role: string) {
    let account;
    if (role === 'admin') {
      account = await this.prisma.admin.findUnique({ where: { id: userId } });
    } else if (role === 'user') {
      account = await this.prisma.user.findUnique({ where: { id: userId } });
    }

    if (!account || !account.isActive || account.isRevoked) {
      throw new UnauthorizedException('User not found, inactive or revoked');
    }

    return account;
  }

  async validateRefreshToken(userId: string, role: string, jwtId: string) {
    let account;
    if (role === 'admin') {
      account = await this.prisma.admin.findUnique({ where: { id: userId } });
    } else if (role === 'user') {
      account = await this.prisma.user.findUnique({ where: { id: userId } });
    }

    if (
      !account ||
      !account.isActive ||
      account.isRevoked ||
      account.jwtId !== jwtId
    ) {
      throw new UnauthorizedException('Invalid or revoked refresh token');
    }

    return account;
  }

  async sendInvitation(email: string) {
    try {
      const existingAdmin = await this.prisma.admin.findUnique({ where: { email } });
      if (existingAdmin) {
        throw new BadRequestException('Email already registered as admin');
      }

      const token = uuidv4();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

      await this.prisma.adminInvitation.upsert({
        where: { email },
        update: { token, expiresAt, isUsed: false },
        create: { email, token, expiresAt },
      });

      await this.mailService.sendAdminInvitation(email, token);
      return { message: 'Invitation sent successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to send invitation');
    }
  }

  async joinAsAdmin(dto: JoinAdminDto) {
    try {
      const invitation = await this.prisma.adminInvitation.findUnique({
        where: { token: dto.token },
      });

      if (!invitation || invitation.isUsed || invitation.expiresAt < new Date()) {
        throw new BadRequestException('Invalid or expired invitation token');
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);

      const admin = await this.prisma.admin.create({
        data: {
          email: invitation.email,
          firstName: dto.firstName,
          lastName: dto.lastName,
          password: hashedPassword,
          isActive: true,
        },
      });

      await this.prisma.adminInvitation.update({
        where: { id: invitation.id },
        data: { isUsed: true },
      });

      const tokens = await this.generateTokens(admin.id, admin.email, 'admin');
      return { message: 'Admin joined successfully', ...tokens };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to join as admin');
    }
  }

  async forgotPassword(email: string, role: RoleEnum) {
    try {
      if (role === RoleEnum.ADMIN) {
        const admin = await this.prisma.admin.findUnique({ where: { email } });
        if (!admin) {
          throw new NotFoundException('Admin not found');
        }

        const token = uuidv4();
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 1);

        await this.prisma.admin.update({
          where: { email },
          data: {
            passwordResetToken: token,
            passwordResetExpiry: expiry,
          },
        });

        await this.mailService.sendPasswordReset(email, token);
      } else if (role === RoleEnum.USER) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
          throw new NotFoundException('User not found');
        }

        const token = uuidv4();
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 1);

        await this.prisma.user.update({
          where: { email },
          data: {
            passwordResetToken: token,
            passwordResetExpiry: expiry,
          },
        });

        await this.mailService.sendPasswordReset(email, token);
      }

      return { message: 'Password reset link sent to email' };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to process forgot password request');
    }
  }

  async resetPassword(dto: any) {
    try {
      if (dto.role === RoleEnum.ADMIN) {
        const admin = await this.prisma.admin.findUnique({
          where: { passwordResetToken: dto.token },
        });

        if (!admin || !admin.passwordResetExpiry || admin.passwordResetExpiry < new Date()) {
          throw new BadRequestException('Invalid or expired reset token');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        await this.prisma.admin.update({
          where: { id: admin.id },
          data: {
            password: hashedPassword,
            passwordResetToken: null,
            passwordResetExpiry: null,
          },
        });
      } else if (dto.role === RoleEnum.USER) {
        const user = await this.prisma.user.findUnique({
          where: { passwordResetToken: dto.token },
        });

        if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
          throw new BadRequestException('Invalid or expired reset token');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            password: hashedPassword,
            passwordResetToken: null,
            passwordResetExpiry: null,
          },
        });
      }

      return { message: 'Password reset successful' };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to reset password');
    }
  }

  async changePassword(id: string, role: RoleEnum, dto: any) {
    try {
      if (role === RoleEnum.ADMIN) {
        const admin = await this.prisma.admin.findUnique({
          where: { id },
        });

        if (!admin) {
          throw new NotFoundException('Admin not found');
        }

        const isPasswordValid = await bcrypt.compare(dto.oldPassword, admin.password);
        if (!isPasswordValid) {
          throw new BadRequestException('Incorrect current password');
        }

        const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

        await this.prisma.admin.update({
          where: { id: admin.id },
          data: { password: hashedPassword },
        });
      } else if (role === RoleEnum.USER) {
        const user = await this.prisma.user.findUnique({
          where: { id },
        });

        if (!user) {
          throw new NotFoundException('User not found');
        }

        const isPasswordValid = await bcrypt.compare(dto.oldPassword, user.password);
        if (!isPasswordValid) {
          throw new BadRequestException('Incorrect current password');
        }

        const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

        await this.prisma.user.update({
          where: { id: user.id },
          data: { password: hashedPassword },
        });
      }

      return { message: 'Password changed successfully' };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to change password');
    }
  }

  async revokeAccount(id: string, role: RoleEnum) {
    try {
      if (role === RoleEnum.ADMIN) {
        await this.prisma.admin.update({
          where: { id },
          data: { isRevoked: true, jwtId: null },
        });
      } else {
        await this.prisma.user.update({
          where: { id },
          data: { isRevoked: true, jwtId: null },
        });
      }
      return { message: 'Account revoked successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Failed to revoke account');
    }
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
      return this.generateTokens(payload.sub, payload.email, payload.role);
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const jwtId = uuidv4();

    if (role === 'admin') {
      await this.prisma.admin.update({ where: { id: userId }, data: { jwtId } });
    } else if (role === 'user') {
      await this.prisma.user.update({ where: { id: userId }, data: { jwtId } });
    }

    const accessTokenPayload = { sub: userId, email, role };
    const refreshTokenPayload = { sub: userId, email, role, jwtId };

    const accessToken = this.jwtService.sign(accessTokenPayload, {
      expiresIn: '15m',
      secret: this.configService.get('JWT_ACCESS_SECRET'),
    });

    const refreshToken = this.jwtService.sign(refreshTokenPayload, {
      expiresIn: '7d',
      secret: this.configService.get('JWT_REFRESH_SECRET'),
    });

    return { accessToken, refreshToken };
  }
}
