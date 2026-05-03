import "dotenv/config";
import { PrismaClient } from './generated/prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seeding...');

  // 1. Seed Admins
  const adminEmail = 'admin@grocery.com';
  const password = 'adminpassword123';
  const adminHashedPassword = await bcrypt.hash(password, 10);
  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      password: adminHashedPassword,
    },
    create: {
      email: adminEmail,
      firstName: 'System',
      lastName: 'Admin',
      password: adminHashedPassword,
      isActive: true,
    },
  });
  console.log(`Admin created: ${admin.email}`);

  // 2. Seed Users
  const userEmail = 'user@grocery.com';
  const userPassword = 'userpassword123';
  const userHashedPassword = await bcrypt.hash(userPassword, 10);
  const user = await prisma.user.upsert({
    where: { email: userEmail },
    update: {
      password: userHashedPassword,
    },
    create: {
      email: userEmail,
      firstName: 'John',
      lastName: 'Doe',
      password: userHashedPassword,
      isActive: true,
    },
  });
  console.log(`User created: ${user.email}`);

  // 3. Seed Grocery Items
  const groceryItems = [
    { name: 'Apple', price: 1.5, description: 'Fresh red apples', inventory: 100 },
    { name: 'Banana', price: 0.8, description: 'Ripe yellow bananas', inventory: 150 },
    { name: 'Milk', price: 3.2, description: 'Full cream milk (1L)', inventory: 50 },
    { name: 'Bread', price: 2.5, description: 'Whole wheat bread', inventory: 40 },
    { name: 'Eggs', price: 4.0, description: 'Dozen farm-fresh eggs', inventory: 30 },
    { name: 'Chicken Breast', price: 7.5, description: 'Boneless chicken breast (500g)', inventory: 25 },
    { name: 'Rice', price: 12.0, description: 'Basmati Rice (5kg)', inventory: 20 },
    { name: 'Pasta', price: 1.2, description: 'Penne Pasta (500g)', inventory: 60 },
  ];

  for (const item of groceryItems) {
    // Since name is not unique, we check by name before creating to avoid duplicates on multiple runs
    const existing = await prisma.groceryItem.findFirst({
      where: { name: item.name },
    });

    if (!existing) {
      await prisma.groceryItem.create({
        data: item,
      });
      console.log(`Grocery item created: ${item.name}`);
    } else {
      console.log(`Grocery item already exists: ${item.name}`);
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
