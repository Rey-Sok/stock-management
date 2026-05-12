import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg(process.env.DATABASE_URL!),
});

async function main() {
  const password = await hash("demo1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.local" },
    update: {},
    create: {
      email: "admin@demo.local",
      name: "Admin User",
      password,
      role: "ADMIN",
    },
  });

  const STAFF_PATHS = [
    "/dashboard",
    "/products",
    "/categories",
    "/suppliers",
    "/purchases",
    "/sales",
    "/inventory",
  ];

  const staff = await prisma.user.upsert({
    where: { email: "staff@demo.local" },
    update: { staffAllowedPaths: STAFF_PATHS },
    create: {
      email: "staff@demo.local",
      name: "Staff User",
      password,
      role: "STAFF",
      staffAllowedPaths: STAFF_PATHS,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@demo.local" },
    update: {},
    create: {
      email: "manager@demo.local",
      name: "Manager User",
      password,
      role: "MANAGER",
    },
  });

  const catBeverages = await prisma.category.upsert({
    where: { id: "seed-cat-bev" },
    update: {},
    create: {
      id: "seed-cat-bev",
      name: "Beverages",
      description: "Drinks",
    },
  });

  const catFood = await prisma.category.upsert({
    where: { id: "seed-cat-food" },
    update: {},
    create: {
      id: "seed-cat-food",
      name: "Food",
      description: "Groceries",
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { id: "seed-sup-1" },
    update: {},
    create: {
      id: "seed-sup-1",
      name: "Fresh Foods Wholesale",
      companyName: "FFW Ltd",
      phone: "+1-555-0100",
      email: "orders@ffw.example",
      address: "100 Market St",
    },
  });

  await prisma.product.upsert({
    where: { productCode: "SKU-WATER-500" },
    update: {},
    create: {
      productCode: "SKU-WATER-500",
      name: "Spring Water 500ml",
      description: "Packaged drinking water",
      price: "1.29",
      costPrice: "0.55",
      quantity: 120,
      categoryId: catBeverages.id,
      supplierId: supplier.id,
    },
  });

  await prisma.product.upsert({
    where: { productCode: "SKU-SNACK-01" },
    update: {},
    create: {
      productCode: "SKU-SNACK-01",
      name: "Trail Mix 200g",
      description: "Nuts and dried fruit",
      price: "4.99",
      costPrice: "2.10",
      quantity: 3,
      categoryId: catFood.id,
      supplierId: supplier.id,
    },
  });

  await prisma.product.upsert({
    where: { productCode: "SKU-PHONE-CASE" },
    update: {},
    create: {
      productCode: "SKU-PHONE-CASE",
      name: "Phone Case Universal",
      description: "Protective case",
      price: "19.99",
      costPrice: "6.50",
      quantity: 0,
      categoryId: catFood.id,
      supplierId: supplier.id,
    },
  });

  console.log("Seed OK:", { admin: admin.email, staff: staff.email, manager: manager.email });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
