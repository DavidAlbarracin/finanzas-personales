import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { accounts = [], categories = [], transactions = [], budgets = [], cdts = [], recurring = [] } = body;

    console.log('Iniciando importación de datos desde JSON...');

    await prisma.$transaction(async (tx) => {
      // 1. Limpiar base de datos completa
      await tx.recurringTransaction.deleteMany({});
      await tx.cDT.deleteMany({});
      await tx.transaction.deleteMany({});
      await tx.budget.deleteMany({});
      await tx.category.deleteMany({});
      await tx.account.deleteMany({});

      // 2. Importar Cuentas
      for (const acc of accounts) {
        await tx.account.create({
          data: {
            id: acc.id,
            name: acc.name,
            type: acc.type,
            balance: parseFloat(acc.balance),
            currency: acc.currency,
            createdAt: acc.createdAt ? new Date(acc.createdAt) : new Date(),
          },
        });
      }

      // 3. Importar Categorías
      for (const cat of categories) {
        await tx.category.create({
          data: {
            id: cat.id,
            name: cat.name,
            nameEn: cat.nameEn || cat.name,
            type: cat.type,
            color: cat.color,
            icon: cat.icon,
            createdAt: cat.createdAt ? new Date(cat.createdAt) : new Date(),
          },
        });
      }

      // 4. Importar Transacciones
      for (const tr of transactions) {
        await tx.transaction.create({
          data: {
            id: tr.id,
            description: tr.description,
            amount: parseFloat(tr.amount),
            type: tr.type,
            date: new Date(tr.date),
            currency: tr.currency,
            exchangeRate: parseFloat(tr.exchangeRate || '1.0'),
            accountId: tr.accountId,
            targetAccountId: tr.targetAccountId || null,
            categoryId: tr.categoryId || null,
            createdAt: tr.createdAt ? new Date(tr.createdAt) : new Date(),
          },
        });
      }

      // 5. Importar Presupuestos
      for (const bg of budgets) {
        await tx.budget.create({
          data: {
            id: bg.id,
            limitAmount: parseFloat(bg.limitAmount),
            month: parseInt(bg.month),
            year: parseInt(bg.year),
            categoryId: bg.categoryId,
            createdAt: bg.createdAt ? new Date(bg.createdAt) : new Date(),
          },
        });
      }

      // 6. Importar CDTs
      for (const cdt of cdts) {
        await tx.cDT.create({
          data: {
            id: cdt.id,
            name: cdt.name,
            bank: cdt.bank,
            principal: parseFloat(cdt.principal),
            rate: parseFloat(cdt.rate),
            termDays: parseInt(cdt.termDays),
            startDate: new Date(cdt.startDate),
            endDate: new Date(cdt.endDate),
            taxRate: parseFloat(cdt.taxRate || '4.0'),
            interestGross: parseFloat(cdt.interestGross),
            interestNet: parseFloat(cdt.interestNet),
            status: cdt.status,
            createdAt: cdt.createdAt ? new Date(cdt.createdAt) : new Date(),
          },
        });
      }

      // 7. Importar Transacciones Recurrentes
      for (const rec of recurring) {
        await tx.recurringTransaction.create({
          data: {
            id: rec.id,
            description: rec.description,
            amount: parseFloat(rec.amount),
            type: rec.type,
            frequency: rec.frequency,
            nextDueDate: new Date(rec.nextDueDate),
            currency: rec.currency,
            categoryId: rec.categoryId || null,
            accountId: rec.accountId,
            createdAt: rec.createdAt ? new Date(rec.createdAt) : new Date(),
          },
        });
      }
    });

    console.log('Importación completada con éxito.');
    return NextResponse.json({ success: true, message: 'Datos importados correctamente en la base de datos' });
  } catch (error: any) {
    console.error('Error importing database:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
