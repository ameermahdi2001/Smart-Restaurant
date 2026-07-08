'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  DollarSign, ShoppingCart, Users, Package, UserCog, TrendingUp,
  Clock, Star, AlertTriangle, BarChart3, PieChart,
} from 'lucide-react';

interface ReportData {
  salesSummary: {
    totalSales: number;
    totalDiscount: number;
    totalDeliveryFees: number;
    totalTips: number;
    netRevenue: number;
    orderCount: number;
    averageOrderValue: number;
  };
  paymentBreakdown: {
    cash: number;
    online: number;
  };
  orderTypeBreakdown: {
    dineIn: number;
    takeaway: number;
    delivery: number;
  };
  ordersByStatus: { status: string; count: number }[];
  topMeals: {
    mealId: string;
    mealName: string;
    _sum: { quantity: number | null };
    _count: { id: number };
    category: { nameAr: string } | null;
  }[];
  subscriptionStats: {
    activeCount: number;
    plans: {
      id: string;
      nameEn: string;
      price: number;
      activeSubscribers: number;
      revenue: number;
    }[];
    totalMealsUsed: number;
    totalMealsRemaining: number;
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
}

// Mock extended data for tabs not fully covered by the reports API
const mockExtendedData = {
  weeklyRevenue: [
    { label: 'الأسبوع الحالي', value: 12500 },
    { label: 'الأسبوع الماضي', value: 11200 },
  ],
  monthlyRevenue: [
    { label: 'الشهر الحالي', value: 48500 },
    { label: 'الشهر الماضي', value: 45000 },
  ],
  ordersByHour: [
    { hour: '6-8', count: 5 },
    { hour: '8-10', count: 15 },
    { hour: '10-12', count: 35 },
    { hour: '12-14', count: 50 },
    { hour: '14-16', count: 30 },
    { hour: '16-18', count: 20 },
    { hour: '18-20', count: 45 },
    { hour: '20-22', count: 25 },
  ],
  staffPerformance: [
    { name: 'أحمد', orders: 45, avgTime: 12, rating: 4.5, shift: 'صباحي' },
    { name: 'سعيد', orders: 38, avgTime: 15, rating: 4.2, shift: 'صباحي' },
    { name: 'خالد', orders: 52, avgTime: 10, rating: 4.8, shift: 'مسائي' },
    { name: 'عمر', orders: 41, avgTime: 14, rating: 4.3, shift: 'مسائي' },
  ],
  costs: {
    ingredients: 22000,
    salaries: 15000,
    rent: 5000,
    utilities: 3000,
    marketing: 2000,
    other: 1500,
  },
};

export default function ReportsScreen() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/reports');
        const data = await res.json();
        setReport(data);
      } catch (err) {
        console.error('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const s = report?.salesSummary;
  const maxRevenue = (report?.revenueBreakdown?.daily || []).reduce((max, d) => Math.max(max, d.revenue), 1);
  const topMealMax = (report?.topMeals?.[0]?._sum?.quantity || 1) as number;
  const maxHourCount = Math.max(...mockExtendedData.ordersByHour.map((h) => h.count), 1);
  const totalCosts = mockExtendedData.costs.ingredients + mockExtendedData.costs.salaries + mockExtendedData.costs.rent + mockExtendedData.costs.utilities + mockExtendedData.costs.marketing + mockExtendedData.costs.other;
  const netProfit = (s?.totalSales || 0) - totalCosts;
  const profitMargin = (s?.totalSales || 0) > 0 ? (netProfit / (s?.totalSales || 0)) * 100 : 0;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-400',
    confirmed: 'bg-blue-400',
    preparing: 'bg-blue-500',
    ready: 'bg-purple-400',
    out_for_delivery: 'bg-orange-400',
    delivered: 'bg-emerald-400',
    cancelled: 'bg-red-400',
  };

  const totalStatusCount = (report?.ordersByStatus || []).reduce((sum, o) => sum + o.count, 0);

  return (
    <div className="p-4 md:p-6">
      <Tabs defaultValue="sales" dir="rtl">
        <TabsList className="w-full grid grid-cols-6 mb-6 overflow-x-auto no-scrollbar">
          <TabsTrigger value="sales" className="text-xs">المبيعات</TabsTrigger>
          <TabsTrigger value="orders" className="text-xs">الطلبات</TabsTrigger>
          <TabsTrigger value="subscribers" className="text-xs">المشتركين</TabsTrigger>
          <TabsTrigger value="inventory" className="text-xs">المخزون</TabsTrigger>
          <TabsTrigger value="staff" className="text-xs">الموظفين</TabsTrigger>
          <TabsTrigger value="profits" className="text-xs">الأرباح</TabsTrigger>
        </TabsList>

        {/* المبيعات Tab */}
        <TabsContent value="sales" className="space-y-6">
          {/* Revenue Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">مبيعات اليوم</p>
                <p className="text-2xl font-bold text-emerald-600">{(s?.totalSales || 0).toFixed(0)} ر.س</p>
                <p className="text-xs text-gray-400">{s?.orderCount || 0} طلب</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">هذا الأسبوع</p>
                <p className="text-2xl font-bold text-blue-600">{mockExtendedData.weeklyRevenue[0].value.toLocaleString()} ر.س</p>
                <p className={`text-xs ${mockExtendedData.weeklyRevenue[0].value > mockExtendedData.weeklyRevenue[1].value ? 'text-emerald-600' : 'text-red-500'}`}>
                  {mockExtendedData.weeklyRevenue[0].value > mockExtendedData.weeklyRevenue[1].value ? '↑' : '↓'} مقارنة بالأسبوع الماضي
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">هذا الشهر</p>
                <p className="text-2xl font-bold text-purple-600">{mockExtendedData.monthlyRevenue[0].value.toLocaleString()} ر.س</p>
                <p className={`text-xs ${mockExtendedData.monthlyRevenue[0].value > mockExtendedData.monthlyRevenue[1].value ? 'text-emerald-600' : 'text-red-500'}`}>
                  {mockExtendedData.monthlyRevenue[0].value > mockExtendedData.monthlyRevenue[1].value ? '↑' : '↓'} مقارنة بالشهر الماضي
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Payment Method */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  حسب طريقة الدفع
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {(() => {
                  const cash = report?.paymentBreakdown?.cash || 0;
                  const online = report?.paymentBreakdown?.online || 0;
                  const totalPay = cash + online || 1;
                  return (
                    <>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>كاش</span>
                          <span className="font-bold">{cash.toFixed(0)} ر.س ({((cash / totalPay) * 100).toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(cash / totalPay) * 100}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>أونلاين</span>
                          <span className="font-bold">{online.toFixed(0)} ر.س ({((online / totalPay) * 100).toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(online / totalPay) * 100}%` }} />
                        </div>
                      </div>
                    </>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Top 10 Meals */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  أعلى 10 وجبات مبيعاً
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="space-y-2">
                  {(report?.topMeals || []).slice(0, 10).map((meal, idx) => {
                    const qty = (meal._sum?.quantity || 0) as number;
                    const pct = (qty / topMealMax) * 100;
                    return (
                      <div key={meal.mealId} className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 w-5 text-center shrink-0">{idx + 1}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between mb-0.5">
                            <span className="text-xs font-medium text-gray-700 truncate">{meal.mealName}</span>
                            <span className="text-xs text-gray-500 shrink-0 mr-2">{qty}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">متوسط قيمة الطلب</span>
                    <span className="font-bold text-emerald-600">{(s?.averageOrderValue || 0).toFixed(2)} ر.س</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 7-day Revenue Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                إيرادات آخر 7 أيام
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="flex items-end gap-2 h-40">
                {(report?.revenueBreakdown?.daily || []).map((day) => {
                  const pct = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                  const dayLabel = new Date(day.date).toLocaleDateString('ar-SA', { weekday: 'short' });
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[10px] text-gray-500 font-bold">{day.revenue.toFixed(0)}</span>
                      <div
                        className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-md transition-all"
                        style={{ height: `${Math.max(pct, 5)}%` }}
                      />
                      <span className="text-[10px] text-gray-400">{dayLabel}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* الطلبات Tab */}
        <TabsContent value="orders" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Status Distribution */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-600" />
                  توزيع حالة الطلبات
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="flex rounded-full overflow-hidden h-6 mb-3">
                  {(report?.ordersByStatus || []).map((item) => (
                    <div
                      key={item.status}
                      className={`${statusColors[item.status] || 'bg-gray-400'} transition-all`}
                      style={{ width: `${(item.count / (totalStatusCount || 1)) * 100}%` }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(report?.ordersByStatus || []).map((item) => (
                    <div key={item.status} className="flex items-center gap-1.5 text-xs">
                      <div className={`w-3 h-3 rounded-full ${statusColors[item.status] || 'bg-gray-400'}`} />
                      <span className="text-gray-600">{item.status}</span>
                      <span className="font-bold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Orders by Type */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-bold text-gray-700">الطلبات حسب النوع</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {[
                  { label: 'عادي', count: report?.orderTypeBreakdown?.dineIn || 0, color: 'bg-blue-500' },
                  { label: 'سفري', count: report?.orderTypeBreakdown?.takeaway || 0, color: 'bg-orange-500' },
                  { label: 'توصيل', count: report?.orderTypeBreakdown?.delivery || 0, color: 'bg-emerald-500' },
                ].map((item) => {
                  const maxType = Math.max(
                    report?.orderTypeBreakdown?.dineIn || 0,
                    report?.orderTypeBreakdown?.takeaway || 0,
                    report?.orderTypeBreakdown?.delivery || 0,
                    1
                  );
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.label}</span>
                        <span className="font-bold">{item.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${(item.count / maxType) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
                <div className="pt-2 border-t text-sm text-gray-500">
                  <span>متوسط وقت التوصيل: </span>
                  <span className="font-bold text-gray-800">25 دقيقة</span>
                </div>
              </CardContent>
            </Card>

            {/* Orders by Hour */}
            <Card className="border-0 shadow-sm lg:col-span-2">
              <CardHeader className="pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  الطلبات حسب الساعة
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="flex items-end gap-1 h-36">
                  {mockExtendedData.ordersByHour.map((h) => {
                    const pct = (h.count / maxHourCount) * 100;
                    return (
                      <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[9px] text-gray-500">{h.count}</span>
                        <div
                          className="w-full bg-emerald-500 rounded-t-sm"
                          style={{ height: `${Math.max(pct, 5)}%` }}
                        />
                        <span className="text-[9px] text-gray-400">{h.hour}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* المشتركين Tab */}
        <TabsContent value="subscribers" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <Users className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                <p className="text-2xl font-bold text-emerald-600">{report?.subscriptionStats?.activeCount || 0}</p>
                <p className="text-xs text-gray-500">مشترك نشط</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <Star className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                <p className="text-2xl font-bold text-blue-600">12</p>
                <p className="text-xs text-gray-500">اشتراكات جديدة هذا الشهر</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-orange-600" />
                <p className="text-2xl font-bold text-orange-600">3</p>
                <p className="text-xs text-gray-500">ملغية هذا الشهر</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700">أشهر الخطط</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-3">
                {(report?.subscriptionStats?.plans || []).map((plan) => {
                  const maxSubs = Math.max(...(report?.subscriptionStats?.plans || []).map((p) => p.activeSubscribers), 1);
                  return (
                    <div key={plan.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{plan.nameEn}</span>
                        <span className="font-bold">{plan.activeSubscribers} مشترك</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(plan.activeSubscribers / maxSubs) * 100}%` }} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">إيرادات: {plan.revenue.toFixed(0)} ر.س</p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-3 border-t grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">إجمالي الوجبات المستخدمة:</span>
                  <span className="font-bold mr-1">{report?.subscriptionStats?.totalMealsUsed || 0}</span>
                </div>
                <div>
                  <span className="text-gray-500">الوجبات المتبقية:</span>
                  <span className="font-bold mr-1">{report?.subscriptionStats?.totalMealsRemaining || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* المخزون Tab */}
        <TabsContent value="inventory" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <Package className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                <p className="text-2xl font-bold text-emerald-600">{(report?.alerts?.lowStockIngredients?.length || 0)}</p>
                <p className="text-xs text-gray-500">مكون منخفض المخزون</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <DollarSign className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                <p className="text-2xl font-bold text-blue-600">15,000 ر.س</p>
                <p className="text-xs text-gray-500">قيمة المخزون الإجمالية (تقديرية)</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                مكونات منخفضة المخزون
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {(report?.alerts?.lowStockIngredients || []).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">لا توجد مكونات منخفضة</p>
                ) : (
                  (report?.alerts?.lowStockIngredients || []).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100">
                      <span className="text-sm font-medium text-gray-800">{item.nameAr}</span>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-red-100 text-red-700 text-xs">{item.stockQty} / {item.minStock} {item.unit}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* الموظفين Tab */}
        <TabsContent value="staff" className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <UserCog className="w-4 h-4 text-emerald-600" />
                أداء الموظفين
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-right text-xs font-bold text-gray-600 pb-2">الاسم</th>
                      <th className="text-center text-xs font-bold text-gray-600 pb-2">الطلبات</th>
                      <th className="text-center text-xs font-bold text-gray-600 pb-2">متوسط الوقت</th>
                      <th className="text-center text-xs font-bold text-gray-600 pb-2">التقييم</th>
                      <th className="text-center text-xs font-bold text-gray-600 pb-2">الشيفت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockExtendedData.staffPerformance.map((staff) => (
                      <tr key={staff.name} className="border-b border-gray-50">
                        <td className="py-2.5 font-medium">{staff.name}</td>
                        <td className="py-2.5 text-center">{staff.orders}</td>
                        <td className="py-2.5 text-center">{staff.avgTime} د</td>
                        <td className="py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                            <span>{staff.rating}</span>
                          </div>
                        </td>
                        <td className="py-2.5 text-center">
                          <Badge variant="secondary" className="text-xs">{staff.shift}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700">توزيع الشيفتات</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {[
                { label: 'صباحي', count: 2, color: 'bg-yellow-500' },
                { label: 'مسائي', count: 2, color: 'bg-blue-500' },
                { label: 'ليلي', count: 0, color: 'bg-gray-500' },
              ].map((shift) => (
                <div key={shift.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{shift.label}</span>
                    <span className="font-bold">{shift.count} موظف</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`h-full ${shift.color} rounded-full`} style={{ width: `${shift.count > 0 ? 50 : 0}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* الأرباح Tab */}
        <TabsContent value="profits" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">صافي الربح</p>
                <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {netProfit.toLocaleString()} ر.س
                </p>
                <p className="text-xs text-gray-400">هذا الشهر (تقديري)</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">هامش الربح</p>
                <p className="text-2xl font-bold text-blue-600">{profitMargin.toFixed(1)}%</p>
                <Progress value={Math.max(profitMargin, 0)} className="h-2 mt-2" />
              </CardContent>
            </Card>
          </div>

          {/* Revenue vs Costs */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700">الإيرادات مقابل التكاليف</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-emerald-700 font-medium">الإيرادات</span>
                  <span className="font-bold text-emerald-700">{(s?.totalSales || 0).toLocaleString()} ر.س</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              {[
                { label: 'المواد الخام', value: mockExtendedData.costs.ingredients, color: 'bg-red-400' },
                { label: 'الرواتب', value: mockExtendedData.costs.salaries, color: 'bg-orange-400' },
                { label: 'الإيجار', value: mockExtendedData.costs.rent, color: 'bg-blue-400' },
                { label: 'المرافق', value: mockExtendedData.costs.utilities, color: 'bg-yellow-400' },
                { label: 'التسويق', value: mockExtendedData.costs.marketing, color: 'bg-purple-400' },
                { label: 'أخرى', value: mockExtendedData.costs.other, color: 'bg-gray-400' },
              ].map((cost) => (
                <div key={cost.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{cost.label}</span>
                    <span className="font-medium text-gray-700">{cost.value.toLocaleString()} ر.س</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`h-full ${cost.color} rounded-full`} style={{ width: `${(cost.value / (s?.totalSales || 1)) * 100}%` }} />
                  </div>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between text-sm font-bold">
                <span>إجمالي التكاليف</span>
                <span className="text-red-600">{totalCosts.toLocaleString()} ر.س</span>
              </div>
            </CardContent>
          </Card>

          {/* Top Profitable Meals */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700">أعلى الوجبات ربحية</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {[
                  { name: 'صدر دجاج مشوي', profit: 45, margin: 60 },
                  { name: 'سلمون مشوي', profit: 55, margin: 55 },
                  { name: 'ستيك لحم', profit: 50, margin: 50 },
                  { name: 'بول غريك', profit: 20, margin: 66 },
                  { name: 'سموثي بروتين', profit: 18, margin: 72 },
                ].map((meal, idx) => (
                  <div key={meal.name} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-400 w-5 text-center">{idx + 1}</span>
                      <span className="text-sm font-medium">{meal.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-700">
                        ربح {meal.profit} ر.س
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {meal.margin}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}