import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: List orders with filters (?status=, ?type=, ?userId=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const orders = await db.order.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
        ...(userId ? { userId } : {}),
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
        delivery: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.order.count({
      where: {
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    return NextResponse.json({ orders, total, limit, offset });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST: Create new order (generates orderNumber like ORD-XXX)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      type = 'regular',
      paymentMethod = 'cash',
      subscriptionId,
      address,
      notes,
      tip = 0,
      createdById,
      items,
      couponCode,
    } = body;

    if (!items || !items.length) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    // Generate unique order number
    const orderCount = await db.order.count();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(4, '0')}`;

    // Calculate subtotal
    let subtotal = 0;
    const orderItems = items.map(
      (item: {
        mealId: string;
        mealName: string;
        price: number;
        quantity: number;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
        customizations?: string;
        specialNotes?: string;
        station?: string;
      }) => {
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;
        return {
          mealId: item.mealId,
          mealName: item.mealName,
          price: item.price,
          quantity: item.quantity,
          calories: item.calories || 0,
          protein: item.protein || 0,
          carbs: item.carbs || 0,
          fats: item.fats || 0,
          customizations: item.customizations || '{}',
          specialNotes: item.specialNotes || null,
          station: item.station || null,
        };
      }
    );

    // Apply coupon if provided
    let discount = 0;
    if (couponCode) {
      const coupon = await db.coupon.findUnique({
        where: { code: couponCode },
      });
      if (
        coupon &&
        coupon.isActive &&
        coupon.usedCount < (coupon.maxUses ?? Infinity) &&
        subtotal >= coupon.minOrder
      ) {
        const now = new Date();
        if (
          (!coupon.validFrom || coupon.validFrom <= now) &&
          (!coupon.validTo || coupon.validTo >= now)
        ) {
          if (coupon.type === 'percentage') {
            discount = subtotal * (coupon.value / 100);
          } else {
            discount = coupon.value;
          }
          // Increment coupon usage
          await db.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }
    }

    // Calculate delivery fee
    const deliveryFee = type === 'delivery' ? 15 : 0;

    const total = subtotal - discount + deliveryFee + (parseFloat(tip) || 0);

    // Deduct from daily menu quantities if applicable
    for (const item of items) {
      if (type === 'regular') {
        const today = new Date().toISOString().split('T')[0];
        const dailyMenuMeal = await db.dailyMenuMeal.findFirst({
          where: {
            mealId: item.mealId,
            dailyMenu: { date: today, isOpen: true },
          },
        });
        if (dailyMenuMeal) {
          const newQty = dailyMenuMeal.currentQty + item.quantity;
          if (newQty > dailyMenuMeal.maxQty) {
            return NextResponse.json(
              {
                error: `Insufficient quantity for meal ${item.mealName}. Only ${dailyMenuMeal.maxQty - dailyMenuMeal.currentQty} remaining.`,
              },
              { status: 400 }
            );
          }
          await db.dailyMenuMeal.update({
            where: { id: dailyMenuMeal.id },
            data: { currentQty: newQty },
          });
        }
      }
    }

    // Handle subscription meal deduction
    if (subscriptionId) {
      const subscription = await db.subscription.findUnique({
        where: { id: subscriptionId },
      });
      if (subscription && subscription.remainingMeals > 0) {
        const mealsToDeduct = Math.min(
          items.reduce((sum: number, i: { quantity: number }) => sum + i.quantity, 0),
          subscription.remainingMeals
        );
        await db.subscription.update({
          where: { id: subscriptionId },
          data: {
            usedMeals: { increment: mealsToDeduct },
            remainingMeals: { decrement: mealsToDeduct },
          },
        });
        await db.subscriptionTransaction.create({
          data: {
            subscriptionId,
            type: 'use',
            mealsCount: mealsToDeduct,
            notes: `Used for order ${orderNumber}`,
          },
        });
      }
    }

    // Create the order
    const order = await db.order.create({
      data: {
        orderNumber,
        userId: userId || null,
        subscriptionId: subscriptionId || null,
        type,
        status: 'pending',
        paymentMethod,
        paymentStatus: 'pending',
        subtotal,
        discount,
        deliveryFee,
        total,
        address: address || null,
        notes: notes || null,
        tip: parseFloat(tip) || 0,
        createdById: createdById || null,
        items: {
          create: orderItems,
        },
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
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}