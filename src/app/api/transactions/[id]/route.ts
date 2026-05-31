import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Encontrar la transacción original para saber qué revertir
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return NextResponse.json({ error: 'Transacción no encontrada' }, { status: 404 });
    }

    const { amount, type, accountId, targetAccountId, exchangeRate } = transaction;

    // 2. Revertir saldos y eliminar la transacción en una transacción atómica
    await prisma.$transaction(async (tx) => {
      if (type === 'INCOME') {
        // Restar el ingreso del saldo de la cuenta
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { decrement: amount } },
        });
      } else if (type === 'EXPENSE') {
        // Sumar de nuevo el gasto al saldo de la cuenta
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { increment: amount } },
        });
      } else if (type === 'TRANSFER') {
        // Devolver dinero a la cuenta de origen
        await tx.account.update({
          where: { id: accountId },
          data: { balance: { increment: amount } },
        });

        // Restar dinero de la cuenta de destino
        if (targetAccountId) {
          const targetAmount = amount * exchangeRate;
          await tx.account.update({
            where: { id: targetAccountId },
            data: { balance: { decrement: targetAmount } },
          });
        }
      }

      // 3. Eliminar la transacción
      await tx.transaction.delete({
        where: { id },
      });
    });

    return NextResponse.json({ success: true, message: 'Transacción eliminada y saldos revertidos con éxito' });
  } catch (error: any) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
