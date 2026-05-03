import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import { QueryUserDto, QueryAdminDto } from './dto';
import { Prisma } from '../../prisma/generated/prisma/client';
import { RoleEnum } from '../common/enums';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryUserDto) {
    try {
      const { search, isActive, page = 1, limit = 10 } = query;
      const skip = (page - 1) * limit;
      const take = limit;

      const where: Prisma.UserWhereInput = {
        AND: [
          search ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          } : {},
          isActive !== undefined ? { isActive } : {},
        ],
      };

      const [items, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
            isRevoked: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
        this.prisma.user.count({ where }),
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
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }

  async findAllAdmins(query: QueryAdminDto) {
    try {
      const { search, isActive, page = 1, limit = 10 } = query;
      const skip = (page - 1) * limit;
      const take = limit;

      const where: Prisma.AdminWhereInput = {
        AND: [
          search ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          } : {},
          isActive !== undefined ? { isActive } : {},
        ],
      };

      const [items, total] = await Promise.all([
        this.prisma.admin.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
            isRevoked: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
        this.prisma.admin.count({ where }),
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
      throw new InternalServerErrorException('Failed to fetch admins');
    }
  }

  async findOne(id: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          isActive: true,
          isRevoked: true,
          createdAt: true,
          updatedAt: true,
          orders: {
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      return user;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch user details');
    }
  }

  async toggleStatus(id: string) {
    try {
      const user = await this.prisma.user.findUnique({ where: { id } });
      if (!user) throw new NotFoundException(`User with ID ${id} not found`);

      return await this.prisma.user.update({
        where: { id },
        data: { isActive: !user.isActive },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to update user status');
    }
  }

  async revokeTokens(id: string) {
    try {
      const user = await this.prisma.user.findUnique({ where: { id } });
      if (!user) throw new NotFoundException(`User with ID ${id} not found`);

      return await this.prisma.user.update({
        where: { id },
        data: { 
          isRevoked: true,
          jwtId: uuidv4()
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to revoke user tokens');
    }
  }
}
