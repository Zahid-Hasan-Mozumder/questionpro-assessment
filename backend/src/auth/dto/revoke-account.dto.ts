import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { RoleEnum } from 'src/common/enums';

export class RevokeAccountDto {
  @ApiProperty({ example: 'user-uuid', description: 'The ID of the account to revoke' })
  @IsString()
  id: string;

  @ApiProperty({ enum: RoleEnum, example: RoleEnum.USER, description: 'The role of the account' })
  @IsEnum(RoleEnum)
  role: RoleEnum;
}
