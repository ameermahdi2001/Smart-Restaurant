import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Return today's active daily menu with meals, categories, and remaining quantities
export async function GET(request: NextRequest) {
  try {
    const today = new Date().toISOString().split('T')[0];

    const dailyMenu = await db.dailyMenu.findFirst({
      where: {
        date: today,
        isOpen: true,
        status: 'active',
      },
      include: {
        meals: {
          include: {
            meal: {
              include: {
                category: true,
                mealOptions: true,
                ingredients: {
                  include: {
                    ingredient: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!dailyMenu) {
      return NextResponse.json({
        date: today,
        isOpen: false,
        meals: [],
        message: 'No active daily menu found for today',
      });
    }

    const mealsWithRemaining = dailyMenu.meals.map((dmm) => ({
      ...dmm,
      remainingQty: dmm.maxQty - dmm.currentQty,
    }));

    return NextResponse.json({
      ...dailyMenu,
      meals: mealsWithRemaining,
    });
  } catch (error) {
    console.error('Error fetching daily menu:', error);
    return NextResponse.json(
      { error: 'Failed to fetch daily menu' },
      { status: 500 }
    );
  }
}

// POST: "Open day" - creates new daily menu for today with selected meals
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mealIds = [], maxQtys = {}, priceOverrides = {} } = body;

    if (!mealIds.length) {
      return NextResponse.json(
        { error: 'At least one meal must be selected' },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().split('T')[0];

    // Check if there's already an active daily menu for today
    const existing = await db.dailyMenu.findFirst({
      where: { date: today, isOpen: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A daily menu is already open for today' },
        { status: 409 }
      );
    }

    // Create the daily menu with selected meals
    const dailyMenu = await db.dailyMenu.create({
      data: {
        date: today,
        isOpen: true,
        status: 'active',
        meals: {
          create: mealIds.map((mealId: string) => ({
            mealId,
            maxQty: maxQtys[mealId] || 50,
            priceOverride: priceOverrides[mealId] || null,
          })),
        },
      },
      include: {
        meals: {
          include: {
            meal: {
              include: {
                category: true,
                mealOptions: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(dailyMenu, { status: 201 });
  } catch (error) {
    console.error('Error creating daily menu:', error);
    return NextResponse.json(
      { error: 'Failed to create daily menu' },
      { status: 500 }
    );
  }
}