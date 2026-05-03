import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto, UpdateCartItemDto } from './dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    try {
      let cart = await this.prisma.cart.findFirst({
        where: { userId, isActive: true },
        include: {
          items: {
            where: {
              isCheckedOut: false,
            },
            include: {
              groceryItem: true,
            },
          },
        },
      });

      if (!cart) {
        cart = await this.prisma.cart.create({
          data: { userId, isActive: true },
          include: {
            items: {
              where: {
                isCheckedOut: false,
              },
              include: {
                groceryItem: true,
              },
            },
          },
        });
      }

      return cart;
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch or create cart');
    }
  }

  async addItem(userId: string, dto: AddToCartDto) {
    try {
      const cart = await this.getCart(userId);
      const { groceryItemId, quantity } = dto;

      const item = await this.prisma.groceryItem.findUnique({
        where: { id: groceryItemId },
      });

      if (!item) {
        throw new NotFoundException(`Grocery item with ID ${groceryItemId} not found`);
      }

      if (item.inventory < quantity) {
        throw new BadRequestException(`Insufficient inventory for item ${item.name}`);
      }

      const existingItem = await this.prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          groceryItemId,
        },
      });

      if (existingItem) {
        return await this.prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + quantity },
        });
      }

      return await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          groceryItemId,
          quantity,
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to add item to cart');
    }
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartItemDto) {
    try {
      const cart = await this.getCart(userId);

      const cartItem = await this.prisma.cartItem.findFirst({
        where: {
          id: itemId,
          cartId: cart.id,
        },
        include: { groceryItem: true },
      });

      if (!cartItem) {
        throw new NotFoundException(`Cart item with ID ${itemId} not found in your cart`);
      }

      if (dto.quantity !== undefined && cartItem.groceryItem.inventory < dto.quantity) {
        throw new BadRequestException(`Insufficient inventory for item ${cartItem.groceryItem.name}`);
      }

      return await this.prisma.cartItem.update({
        where: { id: itemId },
        data: {
          ...(dto.quantity !== undefined && { quantity: dto.quantity }),
          ...(dto.isChecked !== undefined && { isChecked: dto.isChecked }),
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to update cart item');
    }
  }

  async removeItem(userId: string, itemId: string) {
    try {
      const cart = await this.getCart(userId);

      const cartItem = await this.prisma.cartItem.findFirst({
        where: {
          id: itemId,
          cartId: cart.id,
        },
      });

      if (!cartItem) {
        throw new NotFoundException(`Cart item with ID ${itemId} not found in your cart`);
      }

      return await this.prisma.cartItem.delete({
        where: { id: itemId },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to remove item from cart');
    }
  }

  async clearCart(userId: string) {
    try {
      const cart = await this.getCart(userId);

      return await this.prisma.cart.update({
        where: { id: cart.id },
        data: { isActive: false },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to clear cart');
    }
  }

  async getCartSummary(userId: string) {
    try {
      const cart = await this.getCart(userId);

      if (!cart) {
        return {
          totalPrice: 0,
          itemCount: 0,
        };
      }

      const checkedItems = cart.items.filter(item => item.isChecked);

      const totalPrice = checkedItems.reduce((sum, item) => {
        return sum + item.groceryItem.price * item.quantity;
      }, 0);

      return {
        totalPrice,
        itemCount: checkedItems.length,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch cart summary');
    }
  }
}
