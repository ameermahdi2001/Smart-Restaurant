import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Get wallet balance for a user (?userId=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId query parameter is required' },
        { status: 400 }
      );
    }

    let wallet = await db.wallet.findUnique({
      where: { userId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    // Auto-create wallet if it doesn't exist
    if (!wallet) {
      wallet = await db.wallet.create({
        data: {
          userId,
          balance: 0,
          totalCashback: 0,
          totalRefunds: 0,
        },
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
        },
      });
    }

    return NextResponse.json(wallet);
  } catch (error) {
    console.error('Error fetching wallet:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallet' },
      { status: 500 }
    );
  }
}

// POST: Add funds to or use wallet
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, type, amount, reference, orderId } = body;

    if (!userId || !type || amount === undefined) {
      return NextResponse.json(
        { error: 'userId, type, and amount are required' },
        { status: 400 }
      );
    }

    const parsedAmount = parseFloat(amount);
    if (parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be greater than zero' },
        { status: 400 }
      );
    }

    const validTypes = ['add_funds', 'use', 'refund', 'cashback', 'gift_card'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: `Invalid type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Get or create wallet
    let wallet = await db.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      wallet = await db.wallet.create({
        data: {
          userId,
          balance: 0,
          totalCashback: 0,
          totalRefunds: 0,
        },
      });
    }

    let newBalance: number;
    let updateData: Record<string, unknown> = {};

    if (type === 'use') {
      if (wallet.balance < parsedAmount) {
        return NextResponse.json(
          { error: 'Insufficient wallet balance', currentBalance: wallet.balance },
          { status: 400 }
        );
      }
      newBalance = wallet.balance - parsedAmount;
    } else if (type === 'refund') {
      newBalance = wallet.balance + parsedAmount;
      updateData.totalRefunds = { increment: parsedAmount };
    } else if (type === 'cashback') {
      newBalance = wallet.balance + parsedAmount;
      updateData.totalCashback = { increment: parsedAmount };
    } else {
      // add_funds, gift_card
      newBalance = wallet.balance + parsedAmount;
    }

    const updatedWallet = await db.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: newBalance,
        ...updateData,
      },
    });

    const walletTransaction = await db.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type,
        amount: parsedAmount,
        balanceAfter: newBalance,
        reference: reference || orderId || null,
      },
    });

    return NextResponse.json({
      wallet: updatedWallet,
      transaction: walletTransaction,
    });
  } catch (error) {
    console.error('Error processing wallet transaction:', error);
    return NextResponse.json(
      { error: 'Failed to process wallet transaction' },
      { status: 500 }
    );
  }
}