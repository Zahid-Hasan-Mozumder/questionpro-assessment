import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateGroceryDto {
  @ApiProperty({ example: 'Apple', description: 'The name of the grocery item' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1.5, description: 'The price of the grocery item' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Fresh red apples', description: 'The description of the grocery item', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 100, description: 'The current inventory count' })
  @IsNumber()
  @Min(0)
  inventory: number;
}
