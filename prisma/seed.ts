import { PrismaClient } from '@prisma/client';

const _prisma = new PrismaClient({
  transactionOptions: {
    timeout: 1000 * 60 * 5,
  },
});

async function main() {
  _prisma.$transaction(async (prisma) => {
    const categories = await prisma.category.count();
    if (categories === 0) {
      await prisma.category.create({
        data: {
          name: 'Fruits',
        },
      });
      await prisma.category.create({
        data: {
          name: 'Vegetables',
        },
      });
      await prisma.category.create({
        data: {
          name: 'Bread',
        },
      });
    } else {
      throw new Error('Categories already exist');
    }
  });
}

main()
  .then(async () => {
    return await _prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await _prisma.$disconnect();
    process.exit(1);
  });
