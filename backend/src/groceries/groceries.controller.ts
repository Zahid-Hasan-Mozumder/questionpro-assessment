import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GroceriesService } from './groceries.service';
import { CreateGroceryDto, UpdateGroceryDto, QueryGroceryDto } from './dto';
import { Authorize } from '../auth/decorators';
import { RoleEnum } from '../common/enums';

@ApiTags('Groceries')
@Controller('groceries')
export class GroceriesController {
  constructor(private readonly groceriesService: GroceriesService) {}

  @Post()
  @Authorize(RoleEnum.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new grocery item (Admin only)' })
  @ApiResponse({ status: 201, description: 'The grocery item has been successfully created.' })
  create(@Body() createGroceryDto: CreateGroceryDto) {
    return this.groceriesService.create(createGroceryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all grocery items with search, filters and pagination' })
  findAll(@Query() query: QueryGroceryDto) {
    return this.groceriesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single grocery item' })
  @ApiResponse({ status: 200, description: 'Return the grocery item.' })
  @ApiResponse({ status: 404, description: 'Grocery item not found.' })
  findOne(@Param('id') id: string) {
    return this.groceriesService.findOne(id);
  }

  @Patch(':id')
  @Authorize(RoleEnum.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a grocery item (Admin only)' })
  @ApiResponse({ status: 200, description: 'The grocery item has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'Grocery item not found.' })
  update(@Param('id') id: string, @Body() updateGroceryDto: UpdateGroceryDto) {
    return this.groceriesService.update(id, updateGroceryDto);
  }

  @Delete(':id')
  @Authorize(RoleEnum.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a grocery item (Admin only)' })
  @ApiResponse({ status: 200, description: 'The grocery item has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Grocery item not found.' })
  remove(@Param('id') id: string) {
    return this.groceriesService.remove(id);
  }
}
