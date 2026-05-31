import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const recurring = await prisma.recurringTransaction.findMany({
      include: {
        category: true,
        account: true,
      },
      orderBy: {
        nextDueDate: 'asc',
      },
    });
    return NextResponse.json(recurring);
  } catch (error: any) {
    console.error('Error fetching recurring transactions:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      description,
      amount,
      type, // INCOME, EXPENSE
      frequency, // DAILY, WEEKLY, MONTHLY, YEARLY
      nextDueDate,
      currency,
      categoryId,
      accountId,
    } = body;

    if (!description || amount === undefined || !type || !frequency || !nextDueDate || !accountId || !currency) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const newRecurring = await prisma.recurringTransaction.create({
      data: {
        description,
        amount: parseFloat(amount),
        type,
        frequency,
        nextDueDate: new Date(nextDueDate),
        currency,
        categoryId: categoryId || null,
        accountId,
      },
      include: {
        category: true,
        account: true,
      },
    });

    return NextResponse.json(newRecurring, { status: 201 });
  } catch (error: any) {
    console.error('Error creating recurring transaction:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Falta el ID de la transacción recurrente' }, { status: 400 });
    }

    await prisma.recurringTransaction.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Planificación eliminada con éxito' });
  } catch (error: any) {
    console.error('Error deleting recurring transaction:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
