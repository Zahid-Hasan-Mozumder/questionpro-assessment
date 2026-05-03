import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'oldPassword123', description: 'The current password' })
  @IsString()
  oldPassword: string;

  @ApiProperty({ example: 'newSecurePassword456', description: 'The new password' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
