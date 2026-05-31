const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando limpieza total de datos y siembra de categorías...');

  // 1. Limpiar datos existentes por completo
  await prisma.recurringTransaction.deleteMany({});
  await prisma.cDT.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.budget.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.account.deleteMany({});

  console.log('Base de datos completamente limpia.');

  // 2. Crear Categorías por defecto
  // Ingresos
  await prisma.category.create({
    data: {
      name: 'Salario y Nómina',
      nameEn: 'Salary & Payroll',
      type: 'INCOME',
      color: 'emerald',
      icon: 'Briefcase',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Inversiones',
      nameEn: 'Investments',
      type: 'INCOME',
      color: 'teal',
      icon: 'TrendingUp',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Rendimientos CDT',
      nameEn: 'CDT Earnings',
      type: 'INCOME',
      color: 'cyan',
      icon: 'Percent',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Honorarios Freelance',
      nameEn: 'Freelance Fees',
      type: 'INCOME',
      color: 'sky',
      icon: 'DollarSign',
    },
  });

  // Gastos
  await prisma.category.create({
    data: {
      name: 'Alimentación y Restaurantes',
      nameEn: 'Food & Dining',
      type: 'EXPENSE',
      color: 'amber',
      icon: 'ShoppingBag',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Arriendo y Hogar',
      nameEn: 'Rent & Housing',
      type: 'EXPENSE',
      color: 'blue',
      icon: 'Home',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Servicios Públicos',
      nameEn: 'Utilities',
      type: 'EXPENSE',
      color: 'yellow',
      icon: 'Lightbulb',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Transporte y Movilidad',
      nameEn: 'Transportation',
      type: 'EXPENSE',
      color: 'indigo',
      icon: 'Car',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Entretenimiento y Ocio',
      nameEn: 'Entertainment',
      type: 'EXPENSE',
      color: 'purple',
      icon: 'Tv',
    },
  });

  await prisma.category.create({
    data: {
      name: 'Salud y Bienestar',
      nameEn: 'Health & Wellness',
      type: 'EXPENSE',
      color: 'rose',
      icon: 'Heart',
    },
  });

  console.log('Categorías inicializadas con éxito. Base de datos lista.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
