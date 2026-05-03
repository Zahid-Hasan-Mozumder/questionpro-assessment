import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class InviteAdminDto {
  @ApiProperty({ example: 'new-admin@example.com', description: 'The email to send the invitation to' })
  @IsEmail()
  email: string;
}
