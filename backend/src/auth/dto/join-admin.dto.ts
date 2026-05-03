import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class JoinAdminDto {
  @ApiProperty({ example: 'abc-123-token', description: 'The invitation token' })
  @IsString()
  token: string;

  @ApiProperty({ example: 'John', description: 'First name of the admin' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name of the admin' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'securePassword123', description: 'The new password' })
  @IsString()
  @MinLength(6)
  password: string;
}
