import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { GetUser, Authorize } from '../auth/decorators';
import { RoleEnum } from 'src/common/enums';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Authorize(RoleEnum.USER)
  @ApiOperation({ summary: 'Place an order from current cart' })
  create(@GetUser('id') userId: string) {
    return this.ordersService.createOrder(userId);
  }

  @Get()
  @Authorize(RoleEnum.USER)
  @ApiOperation({ summary: 'Get current user order history' })
  findAllCurrentUserOrders(@GetUser('id') userId: string) {
    return this.ordersService.findAllCurrentUserOrders(userId);
  }

  @Get('admin/all')
  @Authorize(RoleEnum.ADMIN)
  @ApiOperation({ summary: 'Get all orders (Admin only)' })
  findAllOrders() {
    return this.ordersService.findAllOrders();
  }

  @Get(':id')
  @Authorize(RoleEnum.ADMIN,RoleEnum.USER)
  @ApiOperation({ summary: 'Get order details' })
  findOne(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.ordersService.findOne(userId, id);
  }
}
