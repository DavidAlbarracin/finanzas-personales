import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function POST() {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // Incluir todo el día de hoy

    // 1. Obtener todas las transacciones recurrentes que ya vencieron
    const dueRecurring = await prisma.recurringTransaction.findMany({
      where: {
        nextDueDate: {
          lte: today,
        },
      },
    });

    if (dueRecurring.length === 0) {
      return NextResponse.json({ processed: 0, message: 'No hay transacciones recurrentes pendientes por procesar' });
    }

    let processedCount = 0;

    // Procesar cada una en transacciones de base de datos individuales
    for (const rec of dueRecurring) {
      let currentDueDate = new Date(rec.nextDueDate);
      
      await prisma.$transaction(async (tx) => {
        // Bucle para procesar múltiples ocurrencias si la app no se ha abierto en mucho tiempo
        while (currentDueDate <= today) {
          // A. Crear la transacción real
          await tx.transaction.create({
            data: {
              description: rec.description,
              amount: rec.amount,
              type: rec.type,
              date: new Date(currentDueDate), // Mantener la fecha en que correspondía
              currency: rec.currency,
              exchangeRate: 1.0,
              accountId: rec.accountId,
              categoryId: rec.categoryId,
            },
          });

          // B. Actualizar el saldo de la cuenta asociada
          if (rec.type === 'INCOME') {
            await tx.account.update({
              where: { id: rec.accountId },
              data: { balance: { increment: rec.amount } },
            });
          } else if (rec.type === 'EXPENSE') {
            await tx.account.update({
              where: { id: rec.accountId },
              data: { balance: { decrement: rec.amount } },
            });
          }

          // C. Calcular la siguiente fecha de vencimiento según la frecuencia
          if (rec.frequency === 'DAILY') {
            currentDueDate.setDate(currentDueDate.getDate() + 1);
          } else if (rec.frequency === 'WEEKLY') {
            currentDueDate.setDate(currentDueDate.getDate() + 7);
          } else if (rec.frequency === 'MONTHLY') {
            currentDueDate.setMonth(currentDueDate.getMonth() + 1);
          } else if (rec.frequency === 'YEARLY') {
            currentDueDate.setFullYear(currentDueDate.getFullYear() + 1);
          }

          processedCount++;
        }

        // D. Actualizar la siguiente fecha de vencimiento en el registro del planificador
        await tx.recurringTransaction.update({
          where: { id: rec.id },
          data: {
            nextDueDate: currentDueDate,
          },
        });
      });
    }

    return NextResponse.json({
      success: true,
      processed: processedCount,
      message: `Se procesaron exitosamente ${processedCount} transacciones recurrentes.`,
    });
  } catch (error: any) {
    console.error('Error processing recurring transactions:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
