import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CartService } from '../cart/cart.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartService: CartService,
  ) {}

  async createOrder(userId: string) {
    try {
      const cart = await this.cartService.getCart(userId);

      if (!cart.items || cart.items.length === 0) {
        throw new BadRequestException('Cannot place an order with an empty cart');
      }

      const itemsToOrder = cart.items.filter((item) => item.isChecked);

      if (itemsToOrder.length === 0) {
        throw new BadRequestException('No items selected for order. Please check at least one item.');
      }

      for (const item of itemsToOrder) {
        if (item.groceryItem.inventory < item.quantity) {
          throw new BadRequestException(
            `Insufficient inventory for item ${item.groceryItem.name}. Available: ${item.groceryItem.inventory}, Requested: ${item.quantity}`,
          );
        }
      }

      const totalOrderPrice = itemsToOrder.reduce(
        (sum, item) => sum + item.groceryItem.price * item.quantity,
        0,
      );

      return await this.prisma.$transaction(async (tx) => {
        const trackingNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        const order = await tx.order.create({
          data: {
            userId,
            cartId: cart.id,
            totalPrice: totalOrderPrice,
            trackingNumber,
            items: {
              create: itemsToOrder.map((item) => ({
                groceryItemId: item.groceryItemId,
                quantity: item.quantity,
                price: item.groceryItem.price,
              })),
            },
          },
          include: {
            items: {
              include: {
                groceryItem: true,
              },
            },
          },
        });

        for (const item of itemsToOrder) {
          await tx.groceryItem.update({
            where: { id: item.groceryItemId },
            data: {
              inventory: {
                decrement: item.quantity,
              },
            },
          });

          await tx.cartItem.update({
            where: { id: item.id },
            data: { isCheckedOut: true },
          });
        }

        const remainingItems = await tx.cartItem.count({
          where: {
            cartId: cart.id,
            isCheckedOut: false,
          },
        });

        if (remainingItems === 0) {
          await tx.cart.update({
            where: { id: cart.id },
            data: { isActive: false },
          });
        }

        return order;
      });
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to create order');
    }
  }

  async findAllCurrentUserOrders(userId: string) {
    try {
      return await this.prisma.order.findMany({
        where: { userId },
        include: {
          items: {
            include: {
              groceryItem: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch orders');
    }
  }

  async findOne(userId: string, orderId: string) {
    try {
      const order = await this.prisma.order.findFirst({
        where: {
          id: orderId,
          userId,
        },
        include: {
          items: {
            include: {
              groceryItem: true,
            },
          },
        },
      });

      if (!order) {
        throw new NotFoundException(`Order with ID ${orderId} not found`);
      }

      return order;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch order details');
    }
  }

  async findAllOrders() {
    try {
      return await this.prisma.order.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          items: {
            include: {
              groceryItem: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch all orders');
    }
  }
}
