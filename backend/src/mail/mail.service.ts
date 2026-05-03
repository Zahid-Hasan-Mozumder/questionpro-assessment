import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('MAIL_HOST'),
      port: this.configService.get('MAIL_PORT'),
      auth: {
        user: this.configService.get('MAIL_USER'),
        pass: this.configService.get('MAIL_PASS'),
      },
    });
  }

  async sendAdminInvitation(email: string, token: string) {
    try {
      const inviteLink = `${this.configService.get('FRONTEND_URL')}/join-admin?token=${token}`;
      await this.transporter.sendMail({
        from: '"Admin Platform" <no-reply@example.com>',
        to: email,
        subject: 'You are invited to become an Admin',
        html: `<p>Click the link below to set your password and join:</p><a href="${inviteLink}">${inviteLink}</a>`,
      });
    } catch (error) {
      console.error('Failed to send admin invitation email:', error);
      // We don't necessarily want to break the invite flow if mail fails, 
      // but the user should know if it's a critical error.
      // For now, we'll throw to be consistent with the user's request.
      throw new Error('Failed to send invitation email');
    }
  }

  async sendPasswordReset(email: string, token: string) {
    try {
      const resetLink = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;
      await this.transporter.sendMail({
        from: '"Admin Platform" <no-reply@example.com>',
        to: email,
        subject: 'Password Reset Request',
        html: `<p>Click the link below to reset your password:</p><a href="${resetLink}">${resetLink}</a>`,
      });
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }
}
