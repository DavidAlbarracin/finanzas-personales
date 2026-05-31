import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const accountId = searchParams.get('accountId');
    const type = searchParams.get('type');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {};

    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId;
    }
    if (accountId && accountId !== 'all') {
      where.accountId = accountId;
    }
    if (type && type !== 'all') {
      where.type = type;
    }
    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        where.date.lte = new Date(endDate);
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: true,
        account: true,
        targetAccount: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      description,
      amount,
      type, // INCOME, EXPENSE, TRANSFER
      date,
      categoryId,
      accountId,
      targetAccountId,
      currency,
      exchangeRate = 1.0,
    } = body;

    if (!description || amount === undefined || !type || !date || !accountId || !currency) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const transactionAmount = parseFloat(amount);
    const rate = parseFloat(exchangeRate) || 1.0;

    // Ejecutar transacciones de forma atómica para asegurar la integridad de los saldos
    const result = await prisma.$transaction(async (tx) => {
      // 1. Crear la transacción
      const newTransaction = await tx.transaction.create({
        data: {
          description,
          amount: transactionAmount,
          type,
          date: new Date(date),
          currency,
          exchangeRate: rate,
          accountId,
          targetAccountId: type === 'TRANSFER' ? targetAccountId : null,
          categoryId: type !== 'TRANSFER' ? categoryId : null,
        },
      });

      // 2. Actualizar saldos de cuentas
      if (type === 'INCOME') {
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { increment: transactionAmount } },
        });
      } else if (type === 'EXPENSE') {
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { decrement: transactionAmount } },
        });
      } else if (type === 'TRANSFER') {
        if (!targetAccountId) {
          throw new Error('Falta la cuenta de destino para la transferencia');
        }

        // Restar del origen
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { decrement: transactionAmount } },
        });

        // Sumar al destino (considerando la tasa de cambio)
        const targetAmount = transactionAmount * rate;
        await tx.account.update({
          where: { id: targetAccountId },
          data: { balance: { increment: targetAmount } },
        });
      }

      return newTransaction;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Error creating transaction:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
