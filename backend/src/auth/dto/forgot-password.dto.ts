import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum } from 'class-validator';
import { RoleEnum } from 'src/common/enums';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'admin@example.com', description: 'The email of the admin' })
  @IsEmail()
  email: string;

  @ApiProperty({ enum: RoleEnum, example: RoleEnum.ADMIN, description: 'The role of the account' })
  @IsEnum(RoleEnum)
  role: RoleEnum;
}
