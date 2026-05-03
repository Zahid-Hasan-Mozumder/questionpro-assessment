import { Module } from '@nestjs/common';
import { GroceriesService } from './groceries.service';
import { GroceriesController } from './groceries.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GroceriesController],
  providers: [GroceriesService],
  exports: [GroceriesService],
})
export class GroceriesModule {}
