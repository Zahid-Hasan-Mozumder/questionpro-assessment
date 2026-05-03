import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGroceryDto, UpdateGroceryDto, QueryGroceryDto } from './dto';
import { Prisma } from '../../prisma/generated/prisma/client';

@Injectable()
export class GroceriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createGroceryDto: CreateGroceryDto) {
    try {
      return await this.prisma.groceryItem.create({
        data: createGroceryDto,
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create grocery item');
    }
  }

  async findAll(query: QueryGroceryDto) {
    try {
      const { search, minPrice, maxPrice, page = 1, limit = 10 } = query;
      const skip = (page - 1) * limit;
      const take = limit;

      const where: Prisma.GroceryItemWhereInput = {
        AND: [
          search ? { name: { contains: search, mode: 'insensitive' } } : {},
          minPrice !== undefined ? { price: { gte: minPrice } } : {},
          maxPrice !== undefined ? { price: { lte: maxPrice } } : {},
        ],
      };

      const [items, total] = await Promise.all([
        this.prisma.groceryItem.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.groceryItem.count({ where }),
      ]);

      return {
        items,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch grocery items');
    }
  }

  async findOne(id: string) {
    try {
      const item = await this.prisma.groceryItem.findUnique({
        where: { id },
      });

      if (!item) {
        throw new NotFoundException(`Grocery item with ID ${id} not found`);
      }

      return item;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch grocery item');
    }
  }

  async update(id: string, updateGroceryDto: UpdateGroceryDto) {
    try {
      await this.findOne(id); // Ensure it exists

      return await this.prisma.groceryItem.update({
        where: { id },
        data: updateGroceryDto,
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update grocery item');
    }
  }

  async remove(id: string) {
    try {
      await this.findOne(id); // Ensure it exists

      return await this.prisma.groceryItem.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete grocery item');
    }
  }
}
