import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List all subscription plans
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') !== 'false';

    const plans = await db.subscriptionPlan.findMany({
      where: {
        ...(activeOnly ? { isActive: true } : {}),
      },
      include: {
        _count: {
          select: {
            subscriptions: {
              where: { status: 'active' },
            },
          },
        },
      },
      orderBy: { price: 'asc' },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription plans' },
      { status: 500 }
    );
  }
}