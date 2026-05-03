import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { RoleEnum } from 'src/common/enums';

export class LoginDto {
  @ApiProperty({ example: 'admin@example.com', description: 'The email of the admin' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: 'The password of the admin' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: RoleEnum, example: RoleEnum.ADMIN, description: 'The role of the account' })
  @IsEnum(RoleEnum)
  role: RoleEnum;
}
