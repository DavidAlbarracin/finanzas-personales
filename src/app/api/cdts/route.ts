import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const cdts = await prisma.cDT.findMany({
      orderBy: {
        startDate: 'desc',
      },
    });

    const today = new Date();
    
    // Actualizar el estado dinámicamente si han vencido en la base de datos
    const updatedCdts = await Promise.all(
      cdts.map(async (cdt) => {
        const hasMatured = new Date(cdt.endDate) <= today;
        const expectedStatus = hasMatured ? 'MATURED' : 'ACTIVE';
        
        if (cdt.status !== expectedStatus) {
          return await prisma.cDT.update({
            where: { id: cdt.id },
            data: { status: expectedStatus },
          });
        }
        return cdt;
      })
    );

    return NextResponse.json(updatedCdts);
  } catch (error: any) {
    console.error('Error fetching CDTs:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      bank,
      principal, // Monto base
      rate, // E.A. %
      termDays, // Plazo en días
      startDate,
      taxRate = 4.0, // Retención en la fuente (por defecto 4%)
      sourceAccountId, // Cuenta de donde sale el dinero
    } = body;

    if (!name || !bank || principal === undefined || rate === undefined || termDays === undefined || !startDate) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const principalVal = parseFloat(principal);
    const rateVal = parseFloat(rate);
    const termVal = parseInt(termDays);
    const taxRateVal = parseFloat(taxRate);
    
    // 1. Calcular fecha de vencimiento
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + termVal);

    // 2. Calcular rendimientos (base 360 días lineal colombiana)
    const interestGross = Math.round(principalVal * (rateVal / 100) * (termVal / 360));
    const taxWithheld = Math.round(interestGross * (taxRateVal / 100));
    const interestNet = interestGross - taxWithheld;

    const today = new Date();
    const status = end <= today ? 'MATURED' : 'ACTIVE';

    const result = await prisma.$transaction(async (tx) => {
      // 3. Crear el CDT
      const newCdt = await tx.cDT.create({
        data: {
          name,
          bank,
          principal: principalVal,
          rate: rateVal,
          termDays: termVal,
          startDate: start,
          endDate: end,
          taxRate: taxRateVal,
          interestGross,
          interestNet,
          status,
        },
      });

      // 4. Si se especifica una cuenta de origen, debitar el dinero y crear una transacción de gasto
      if (sourceAccountId) {
        // Encontrar la categoría "Inversiones"
        let category = await tx.category.findFirst({
          where: { type: 'INCOME', name: { contains: 'Inversión' } },
        });

        if (!category) {
          // Si no existe, buscar categoría general o usar null
          category = await tx.category.findFirst({
            where: { type: 'INCOME' },
          });
        }

        // Crear la transacción de egreso
        await tx.transaction.create({
          data: {
            description: `Constitución CDT: ${name} (${bank})`,
            amount: principalVal,
            type: 'EXPENSE',
            date: start,
            currency: 'COP',
            accountId: sourceAccountId,
            categoryId: category?.id || null,
          },
        });

        // Actualizar el saldo de la cuenta de origen (restar el capital del CDT)
        await tx.account.update({
          where: { id: sourceAccountId },
          data: { balance: { decrement: principalVal } },
        });
      }

      return newCdt;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Error creating CDT:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Falta el ID del CDT' }, { status: 400 });
    }

    await prisma.cDT.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'CDT eliminado con éxito' });
  } catch (error: any) {
    console.error('Error deleting CDT:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
