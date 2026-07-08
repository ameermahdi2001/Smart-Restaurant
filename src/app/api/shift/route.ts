import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Get current shift
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cashierId = searchParams.get('cashierId');

    const where: Record<string, unknown> = { status: 'open' };
    if (cashierId) where.cashierId = cashierId;

    const currentShift = await db.cashShift.findFirst({
      where,
      orderBy: { openedAt: 'desc' },
    });

    if (!currentShift) {
      return NextResponse.json({
        active: false,
        message: 'No open shift found',
      });
    }

    // Calculate current totals
    const shiftOrders = await db.order.findMany({
      where: {
        createdAt: { gte: currentShift.openedAt },
        status: { notIn: ['cancelled', 'refunded'] },
      },
      select: {
        total: true,
        paymentMethod: true,
      },
    });

    const shiftRefunds = await db.transaction.findMany({
      where: {
        type: 'refund',
        createdAt: { gte: currentShift.openedAt },
      },
      select: {
        amount: true,
      },
    });

    const totalSales = shiftOrders.reduce((sum, o) => sum + o.total, 0);
    const totalCash = shiftOrders
      .filter((o) => o.paymentMethod === 'cash')
      .reduce((sum, o) => sum + o.total, 0);
    const totalOnline = shiftOrders
      .filter((o) => o.paymentMethod !== 'cash')
      .reduce((sum, o) => sum + o.total, 0);
    const totalRefunds = shiftRefunds.reduce((sum, r) => sum + r.amount, 0);

    return NextResponse.json({
      ...currentShift,
      active: true,
      calculated: {
        totalSales,
        totalCash,
        totalOnline,
        totalRefunds,
        netCash: currentShift.openingBalance + totalCash - totalRefunds,
        orderCount: shiftOrders.length,
      },
    });
  } catch (error) {
    console.error('Error fetching current shift:', error);
    return NextResponse.json(
      { error: 'Failed to fetch current shift' },
      { status: 500 }
    );
  }
}

// POST: Open a new shift
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cashierId, openingBalance = 0 } = body;

    if (!cashierId) {
      return NextResponse.json(
        { error: 'cashierId is required' },
        { status: 400 }
      );
    }

    // Check for an existing open shift
    const existingShift = await db.cashShift.findFirst({
      where: { status: 'open' },
    });

    if (existingShift) {
      return NextResponse.json(
        { error: 'A shift is already open. Please close it before opening a new one.' },
        { status: 409 }
      );
    }

    const shift = await db.cashShift.create({
      data: {
        cashierId,
        openedAt: new Date(),
        openingBalance: parseFloat(openingBalance),
        status: 'open',
        totalSales: 0,
        totalCash: 0,
        totalOnline: 0,
        totalRefunds: 0,
      },
    });

    return NextResponse.json(shift, { status: 201 });
  } catch (error) {
    console.error('Error opening shift:', error);
    return NextResponse.json(
      { error: 'Failed to open shift' },
      { status: 500 }
    );
  }
}

// PUT: Close the current shift
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { shiftId, closingBalance } = body;

    // Find the open shift
    let shift;
    if (shiftId) {
      shift = await db.cashShift.findUnique({ where: { id: shiftId } });
    } else {
      shift = await db.cashShift.findFirst({
        where: { status: 'open' },
        orderBy: { openedAt: 'desc' },
      });
    }

    if (!shift) {
      return NextResponse.json(
        { error: 'No open shift found' },
        { status: 404 }
      );
    }

    if (shift.status !== 'open') {
      return NextResponse.json(
        { error: 'This shift is already closed' },
        { status: 400 }
      );
    }

    // Calculate final totals
    const shiftOrders = await db.order.findMany({
      where: {
        createdAt: { gte: shift.openedAt },
        status: { notIn: ['cancelled', 'refunded'] },
      },
      select: {
        total: true,
        paymentMethod: true,
      },
    });

    const shiftRefunds = await db.transaction.findMany({
      where: {
        type: 'refund',
        createdAt: { gte: shift.openedAt },
      },
      select: {
        amount: true,
      },
    });

    const totalSales = shiftOrders.reduce((sum, o) => sum + o.total, 0);
    const totalCash = shiftOrders
      .filter((o) => o.paymentMethod === 'cash')
      .reduce((sum, o) => sum + o.total, 0);
    const totalOnline = shiftOrders
      .filter((o) => o.paymentMethod !== 'cash')
      .reduce((sum, o) => sum + o.total, 0);
    const totalRefunds = shiftRefunds.reduce((sum, r) => sum + r.amount, 0);
    const expectedCash = shift.openingBalance + totalCash - totalRefunds;

    const closedShift = await db.cashShift.update({
      where: { id: shift.id },
      data: {
        closedAt: new Date(),
        closingBalance: closingBalance !== undefined ? parseFloat(closingBalance) : expectedCash,
        status: 'closed',
        totalSales,
        totalCash,
        totalOnline,
        totalRefunds,
      },
    });

    const difference = (closedShift.closingBalance || 0) - expectedCash;

    return NextResponse.json({
      ...closedShift,
      summary: {
        openingBalance: shift.openingBalance,
        cashCollected: totalCash,
        refunds: totalRefunds,
        onlinePayments: totalOnline,
        expectedCash,
        actualCash: closedShift.closingBalance,
        difference,
        totalOrders: shiftOrders.length,
        totalSales,
        duration: closedShift.closedAt
          ? Math.round(
              (closedShift.closedAt.getTime() - shift.openedAt.getTime()) / 60000
            )
          : 0, // duration in minutes
      },
    });
  } catch (error) {
    console.error('Error closing shift:', error);
    return NextResponse.json(
      { error: 'Failed to close shift' },
      { status: 500 }
    );
  }
}