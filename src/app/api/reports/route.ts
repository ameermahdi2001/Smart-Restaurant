import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Comprehensive report data
export async function GET(request: NextRequest) {
  try {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // 1. Today's sales summary
    const todayOrders = await db.order.findMany({
      where: {
        createdAt: { gte: todayStart, lt: todayEnd },
        status: { notIn: ['cancelled', 'refunded'] },
      },
      select: {
        total: true,
        discount: true,
        deliveryFee: true,
        tip: true,
        paymentMethod: true,
        type: true,
      },
    });

    const totalSales = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const totalDiscount = todayOrders.reduce((sum, o) => sum + o.discount, 0);
    const totalDeliveryFees = todayOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
    const totalTips = todayOrders.reduce((sum, o) => sum + o.tip, 0);
    const orderCount = todayOrders.length;

    const cashSales = todayOrders.filter((o) => o.paymentMethod === 'cash').reduce((sum, o) => sum + o.total, 0);
    const onlineSales = todayOrders.filter((o) => o.paymentMethod !== 'cash').reduce((sum, o) => sum + o.total, 0);
    const dineInOrders = todayOrders.filter((o) => o.type === 'dine_in').length;
    const takeawayOrders = todayOrders.filter((o) => o.type === 'takeaway').length;
    const deliveryOrders = todayOrders.filter((o) => o.type === 'delivery').length;

    // 2. Order counts by status
    const ordersByStatus = await db.order.groupBy({
      by: ['status'],
      where: {
        createdAt: { gte: todayStart, lt: todayEnd },
      },
      _count: { id: true },
    });

    // 3. Top selling meals today
    const topMealsRaw = await db.orderItem.groupBy({
      by: ['mealId', 'mealName'],
      where: {
        order: {
          createdAt: { gte: todayStart, lt: todayEnd },
          status: { notIn: ['cancelled', 'refunded'] },
        },
      },
      _sum: {
        quantity: true,
        calories: true,
        protein: true,
      },
      _count: { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10,
    });

    const topMeals = await Promise.all(
      topMealsRaw.map(async (item) => {
        const meal = await db.meal.findUnique({
          where: { id: item.mealId },
          select: {
            category: { select: { nameAr: true, nameEn: true } },
            image: true,
          },
        });
        return {
          ...item,
          category: meal?.category || null,
          image: meal?.image || null,
        };
      })
    );

    // 4. Subscription stats
    const totalActiveSubscriptions = await db.subscription.count({
      where: { status: 'active' },
    });

    const subscriptionRevenue = await db.subscriptionPlan.findMany({
      include: {
        _count: {
          select: {
            subscriptions: {
              where: { status: 'active' },
            },
          },
        },
      },
    });

    const totalSubscriptionMealsUsed = await db.subscription.aggregate({
      _sum: { usedMeals: true, remainingMeals: true },
      where: { status: 'active' },
    });

    // 5. Revenue breakdown by day (last 7 days)
    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const revenueByDay = await db.order.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: sevenDaysAgo, lt: todayEnd },
        status: { notIn: ['cancelled', 'refunded'] },
      },
      _sum: { total: true },
    });

    // Group by date
    const revenueByDate: Record<string, number> = {};
    for (const item of revenueByDay) {
      const dateKey = item.createdAt.toISOString().split('T')[0];
      revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + (item._sum.total || 0);
    }

    // Fill in missing dates
    const dailyRevenue: { date: string; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayStart);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyRevenue.push({
        date: key,
        revenue: revenueByDate[key] || 0,
      });
    }

    // Low stock ingredients
    const lowStockIngredients = await db.ingredient.findMany({
      where: {
        stockQty: { lte: db.ingredient.fields.minStock },
      },
      select: {
        id: true,
        nameAr: true,
        nameEn: true,
        stockQty: true,
        minStock: true,
        unit: true,
      },
    });

    const report = {
      salesSummary: {
        date: todayStart.toISOString().split('T')[0],
        totalSales,
        totalDiscount,
        totalDeliveryFees,
        totalTips,
        netRevenue: totalSales - totalDiscount,
        orderCount,
        averageOrderValue: orderCount > 0 ? totalSales / orderCount : 0,
      },
      paymentBreakdown: {
        cash: cashSales,
        online: onlineSales,
      },
      orderTypeBreakdown: {
        dineIn: dineInOrders,
        takeaway: takeawayOrders,
        delivery: deliveryOrders,
      },
      ordersByStatus: ordersByStatus.map((item) => ({
        status: item.status,
        count: item._count.id,
      })),
      topMeals,
      subscriptionStats: {
        activeCount: totalActiveSubscriptions,
        plans: subscriptionRevenue.map((p) => ({
          id: p.id,
          nameEn: p.nameEn,
          price: p.price,
          activeSubscribers: p._count.subscriptions,
          revenue: p.price * p._count.subscriptions,
        })),
        totalMealsUsed: totalSubscriptionMealsUsed._sum.usedMeals || 0,
        totalMealsRemaining: totalSubscriptionMealsUsed._sum.remainingMeals || 0,
      },
      revenueBreakdown: {
        daily: dailyRevenue,
      },
      alerts: {
        lowStockIngredients,
      },
    };

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}