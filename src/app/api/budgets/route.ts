import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const today = new Date();
    const month = parseInt(searchParams.get('month') || String(today.getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(today.getFullYear()));

    const budgets = await prisma.budget.findMany({
      where: {
        month,
        year,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(budgets);
  } catch (error: any) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { limitAmount, month, year, categoryId } = body;

    if (limitAmount === undefined || !month || !year || !categoryId) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    // Usar upsert basado en la clave única compuesta categoryId_month_year
    const budget = await prisma.budget.upsert({
      where: {
        categoryId_month_year: {
          categoryId,
          month: parseInt(month),
          year: parseInt(year),
        },
      },
      update: {
        limitAmount: parseFloat(limitAmount),
      },
      create: {
        limitAmount: parseFloat(limitAmount),
        month: parseInt(month),
        year: parseInt(year),
        categoryId,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(budget);
  } catch (error: any) {
    console.error('Error setting budget:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
