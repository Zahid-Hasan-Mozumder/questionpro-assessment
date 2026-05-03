import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, MinLength } from 'class-validator';
import { RoleEnum } from 'src/common/enums';

export class ResetPasswordDto {
  @ApiProperty({ example: 'reset-token-123', description: 'The reset token sent via email' })
  @IsString()
  token: string;

  @ApiProperty({ example: 'newSecurePassword123', description: 'The new password' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: RoleEnum, example: RoleEnum.ADMIN, description: 'The role of the account' })
  @IsEnum(RoleEnum)
  role: RoleEnum;
}
