import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Get a single order by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            customerProfile: true,
          },
        },
        items: {
          include: {
            meal: {
              include: {
                category: true,
                ingredients: {
                  include: {
                    ingredient: true,
                  },
                },
              },
            },
          },
        },
        transactions: true,
        delivery: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                phone: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// PUT: Update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, preparedBy, deliveredBy } = body;

    const validStatuses = [
      'pending',
      'confirmed',
      'preparing',
      'ready',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'refunded',
    ];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const order = await db.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const updatedOrder = await db.order.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(preparedBy ? { preparedBy } : {}),
        ...(deliveredBy ? { deliveredBy } : {}),
        // Auto-update payment status when order is delivered
        ...(status === 'delivered' ? { paymentStatus: 'paid' } : {}),
        ...(status === 'cancelled' ? { paymentStatus: 'cancelled' } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        items: {
          include: {
            meal: {
              include: {
                category: true,
              },
            },
          },
        },
        transactions: true,
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

// POST: Create refund for an order
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { reason = 'Customer request', refundAmount } = body;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: true,
        transactions: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.status === 'refunded') {
      return NextResponse.json(
        { error: 'Order has already been refunded' },
        { status: 400 }
      );
    }

    const amount = refundAmount || order.total;

    // Create refund transaction
    const transaction = await db.transaction.create({
      data: {
        orderId: order.id,
        type: 'refund',
        amount: parseFloat(amount),
        method: order.paymentMethod,
        reference: reason,
      },
    });

    // Update order status
    const updatedOrder = await db.order.update({
      where: { id },
      data: {
        status: 'refunded',
        paymentStatus: 'refunded',
      },
    });

    // Add refund to wallet if user exists
    if (order.userId) {
      const wallet = await db.wallet.findUnique({
        where: { userId: order.userId },
      });

      if (wallet) {
        const newBalance = wallet.balance + parseFloat(amount);
        await db.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: newBalance,
            totalRefunds: { increment: parseFloat(amount) },
          },
        });
        await db.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: 'refund',
            amount: parseFloat(amount),
            balanceAfter: newBalance,
            reference: `Refund for order ${order.orderNumber}`,
          },
        });
      }
    }

    return NextResponse.json({
      order: updatedOrder,
      transaction,
      refundAmount: amount,
    });
  } catch (error) {
    console.error('Error creating refund:', error);
    return NextResponse.json(
      { error: 'Failed to create refund' },
      { status: 500 }
    );
  }
}