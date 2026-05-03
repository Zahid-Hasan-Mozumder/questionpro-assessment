import { ApiProperty } from '@nestjs/swagger';

export class AdminProfileDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty({ required: false })
  lastName?: string;
}

export class UserProfileDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false })
  firstName?: string;

  @ApiProperty()
  lastName: string;
}

export class AuthResponseDto {
  @ApiProperty({ type: AdminProfileDto, required: false })
  admin?: AdminProfileDto;

  @ApiProperty({ type: UserProfileDto, required: false })
  user?: UserProfileDto;
}
