'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  DollarSign,
  ShoppingCart,
  Clock,
  Users,
  Star,
  AlertTriangle,
  TrendingUp,
  Package,
} from 'lucide-react';

interface ReportData {
  salesSummary: {
    totalSales: number;
    orderCount: number;
    averageOrderValue: number;
    netRevenue: number;
  };
  ordersByStatus: { status: string; count: number }[];
  topMeals: {
    mealId: string;
    mealName: string;
    _sum: { quantity: number | null };
    _count: { id: number };
    category: { nameAr: string; nameEn: string } | null;
  }[];
  subscriptionStats: {
    activeCount: number;
  };
  revenueBreakdown: {
    daily: { date: string; revenue: number }[];
  };
  alerts: {
    lowStockIngredients: {
      id: string;
      nameAr: string;
      stockQty: number;
      minStock: number;
      unit: string;
    }[];
  };
  paymentBreakdown: {
    cash: number;
    online: number;
  };
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  user: { name: string } | null;
  total: number;
  status: string;
  createdAt: string;
}

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'مؤكد', color: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'قيد التحضير', color: 'bg-blue-100 text-blue-700' },
  ready: { label: 'جاهز', color: 'bg-purple-100 text-purple-700' },
  out_for_delivery: { label: 'قيد التوصيل', color: 'bg-orange-100 text-orange-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
  refunded: { label: 'مسترجع', color: 'bg-gray-100 text-gray-700' },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'الآن';
  if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} ساعة`;
  return `منذ ${Math.floor(diffHr / 24)} يوم`;
}

export default function AdminDashboard() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCount, setActiveCount] = useState(0);
  const [openComplaints, setOpenComplaints] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportRes, ordersRes, complaintsRes] = await Promise.all([
          fetch('/api/reports'),
          fetch('/api/orders?limit=5'),
          fetch('/api/complaints?status=open'),
        ]);
        const reportData = await reportRes.json();
        const ordersData = await ordersRes.json();
        const complaintsData = await complaintsRes.json();

        setReport(reportData);
        setRecentOrders(ordersData.orders || []);
        setOpenComplaints(complaintsData.total || 0);

        const activeOrders = (reportData.ordersByStatus || []).reduce(
          (sum: number, o: any) =>
            ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)
              ? sum + o.count
              : sum,
          0
        );
        setActiveCount(activeOrders);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const avgRating = 4.2;

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  const maxRevenue = (report?.revenueBreakdown?.daily || []).reduce(
    (max, d) => Math.max(max, d.revenue),
    1
  );

  const statCards = [
    {
      label: 'مبيعات اليوم',
      value: `${(report?.salesSummary?.totalSales || 0).toFixed(0)} ر.س`,
      icon: DollarSign,
      bg: 'bg-emerald-50',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'عدد الطلبات',
      value: String(report?.salesSummary?.orderCount || 0),
      icon: ShoppingCart,
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      label: 'طلبات نشطة',
      value: String(activeCount),
      icon: Clock,
      bg: 'bg-orange-50',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
    {
      label: 'المشتركين النشطين',
      value: String(report?.subscriptionStats?.activeCount || 0),
      icon: Users,
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      label: 'متوسط التقييم',
      value: `${avgRating.toFixed(1)} ⭐`,
      icon: Star,
      bg: 'bg-yellow-50',
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
    },
    {
      label: 'الشكاوى المفتوحة',
      value: String(openComplaints),
      icon: AlertTriangle,
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500 truncate">{card.label}</p>
                  <p className="text-lg font-bold text-gray-800 truncate">{card.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              إيرادات آخر ٧ أيام
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-3">
              {(report?.revenueBreakdown?.daily || []).map((day) => {
                const pct = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                const dayLabel = new Date(day.date).toLocaleDateString('ar-SA', {
                  weekday: 'short',
                });
                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-10 text-left shrink-0">{dayLabel}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-emerald-500 to-emerald-400 rounded-full transition-all duration-500 flex items-center justify-end px-2"
                        style={{ width: `${Math.max(pct, 8)}%` }}
                      >
                        <span className="text-[10px] text-white font-bold whitespace-nowrap">
                          {day.revenue.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Meals */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              أكثر الوجبات مبيعاً
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2">
              {(report?.topMeals || []).slice(0, 5).map((meal, idx) => {
                const maxQty = (report?.topMeals?.[0]?._sum?.quantity || 1) as number;
                const qty = (meal._sum?.quantity || 0) as number;
                const pct = (qty / maxQty) * 100;
                return (
                  <div key={meal.mealId} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 w-5 text-center shrink-0">{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 truncate">{meal.mealName}</span>
                        <span className="text-xs text-gray-500 shrink-0 mr-2">{qty} وجبة</span>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                  </div>
                );
              })}
              {(!report?.topMeals || report.topMeals.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد بيانات بعد</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-emerald-600" />
              آخر الطلبات
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {recentOrders.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد طلبات بعد</p>
              ) : (
                recentOrders.map((order) => {
                  const st = statusMap[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-700' };
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-emerald-600">{order.orderNumber}</span>
                          <span className="text-xs text-gray-500">{order.user?.name || 'عميل'}</span>
                        </div>
                        <span className="text-[10px] text-gray-400">{timeAgo(order.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-bold text-gray-700">{order.total.toFixed(0)} ر.س</span>
                        <Badge className={`text-[10px] px-1.5 py-0 ${st.color}`} variant="secondary">
                          {st.label}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              تنبيهات المخزون المنخفض
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {(report?.alerts?.lowStockIngredients || []).length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد تنبيهات</p>
              ) : (
                (report?.alerts?.lowStockIngredients || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-red-50 border border-red-100"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-gray-700">{item.nameAr}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold text-red-600">{item.stockQty}</span>
                      <span className="text-xs text-gray-400">/ {item.minStock} {item.unit}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}