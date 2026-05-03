import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToCartDto {
  @ApiProperty({ description: 'The ID of the grocery item' })
  @IsUUID()
  @IsNotEmpty()
  groceryItemId: string;

  @ApiProperty({ description: 'Quantity to add', default: 1 })
  @IsInt()
  @Min(1)
  quantity: number = 1;
}
