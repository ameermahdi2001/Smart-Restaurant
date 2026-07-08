import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List all customers with their profiles
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const customers = await db.user.findMany({
      where: {
        role: 'customer',
        isActive: true,
      },
      include: {
        customerProfile: true,
        wallet: true,
        loyaltyPoints: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
            complaints: true,
            subscriptions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.user.count({
      where: { role: 'customer', isActive: true },
    });

    return NextResponse.json({ customers, total, limit, offset });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    );
  }
}

// POST: Search customer by phone number (?phone=)
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone) {
      return NextResponse.json(
        { error: 'Phone number query parameter is required' },
        { status: 400 }
      );
    }

    const customer = await db.user.findFirst({
      where: {
        phone: { contains: phone },
        role: 'customer',
      },
      include: {
        customerProfile: true,
        wallet: true,
        loyaltyPoints: true,
        subscriptions: {
          where: { status: 'active' },
          include: {
            plan: true,
          },
        },
        _count: {
          select: {
            orders: true,
            reviews: true,
            complaints: true,
          },
        },
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'No customer found with this phone number' },
        { status: 404 }
      );
    }

    // Get recent orders
    const recentOrders = await db.order.findMany({
      where: { userId: customer.id },
      include: {
        items: {
          include: {
            meal: {
              include: { category: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return NextResponse.json({
      ...customer,
      recentOrders,
    });
  } catch (error) {
    console.error('Error searching customer:', error);
    return NextResponse.json(
      { error: 'Failed to search customer' },
      { status: 500 }
    );
  }
}