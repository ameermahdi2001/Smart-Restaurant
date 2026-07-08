import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List subscriptions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const subscriptions = await db.subscription.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(userId ? { userId } : {}),
      },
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
        plan: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.subscription.count({
      where: {
        ...(status ? { status } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    return NextResponse.json({ subscriptions, total, limit, offset });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}

// POST: Create a new subscription
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      planId,
      proteinLevel = '150',
      dietaryGoal,
      startDate,
      discountPercent = 10,
    } = body;

    if (!userId || !planId || !startDate) {
      return NextResponse.json(
        { error: 'userId, planId, and startDate are required' },
        { status: 400 }
      );
    }

    const plan = await db.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json(
        { error: 'Subscription plan not found' },
        { status: 404 }
      );
    }

    if (!plan.isActive) {
      return NextResponse.json(
        { error: 'This subscription plan is not active' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + plan.daysCount);

    const totalMeals = plan.mealsPerDay * plan.daysCount;

    const subscription = await db.subscription.create({
      data: {
        userId,
        planId,
        proteinLevel,
        dietaryGoal: dietaryGoal || null,
        startDate: start,
        endDate: end,
        totalMeals,
        usedMeals: 0,
        remainingMeals: totalMeals,
        discountPercent: parseFloat(discountPercent),
        status: 'active',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        plan: true,
      },
    });

    // Create initial subscription transaction
    await db.subscriptionTransaction.create({
      data: {
        subscriptionId: subscription.id,
        type: 'purchase',
        mealsCount: totalMeals,
        notes: `Subscription created with plan: ${plan.nameEn}`,
      },
    });

    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}