'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Search, User, Phone, Mail, Target, ShoppingBag, Wallet, Award, ChevronDown, ChevronUp, Heart, Activity, Ruler } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  customerProfile: {
    weight: number | null;
    height: number | null;
    age: number | null;
    activityLevel: string | null;
    dietaryGoal: string | null;
    healthScore: number;
    nutritionScore: number;
  } | null;
  wallet: { balance: number; totalCashback: number; totalRefunds: number } | null;
  loyaltyPoints: { points: number; totalEarned: number; totalRedeemed: number } | null;
  _count: {
    orders: number;
    reviews: number;
    complaints: number;
    subscriptions: number;
  };
}

interface CustomerDetail extends Customer {
  subscriptions: {
    id: string;
    status: string;
    plan: { nameAr: string; type: string; price: number; mealsPerDay: number; daysCount: number };
    usedMeals: number;
    remainingMeals: number;
    startDate: string;
    endDate: string;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    items: { mealName: string; quantity: number }[];
    createdAt: string;
  }[];
}

const goalLabels: Record<string, string> = {
  lose_weight: 'إنقاص الوزن',
  gain_muscle: 'بناء العضلات',
  maintain: 'الحفاظ على الوزن',
  healthy_eating: 'أكل صحي',
};

const activityLabels: Record<string, string> = {
  sedentary: 'قليل النشاط',
  light: 'نشاط خفيف',
  moderate: 'نشاط متوسط',
  active: 'نشاط عالي',
  very_active: 'نشاط شديد جداً',
};

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'مؤكد', color: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'قيد التحضير', color: 'bg-blue-100 text-blue-700' },
  ready: { label: 'جاهز', color: 'bg-purple-100 text-purple-700' },
  out_for_delivery: { label: 'قيد التوصيل', color: 'bg-orange-100 text-orange-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data.customers || []);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchCustomers();
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/customers?phone=${encodeURIComponent(search.trim())}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCustomers([data]);
        setExpandedId(data.id);
        setCustomerDetail(data as CustomerDetail);
      } else {
        setCustomers([]);
      }
    } catch (err) {
      console.error('Error searching:', err);
    } finally {
      setSearching(false);
    }
  };

  const handleExpand = async (customerId: string) => {
    if (expandedId === customerId) {
      setExpandedId(null);
      setCustomerDetail(null);
      return;
    }
    setExpandedId(customerId);
    setDetailLoading(true);
    try {
      const customer = customers.find((c) => c.id === customerId);
      if (!customer) return;
      const res = await fetch(`/api/customers?phone=${encodeURIComponent(customer.phone)}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCustomerDetail(data as CustomerDetail);
      }
    } catch (err) {
      console.error('Error fetching detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex gap-3">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-24" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="ابحث برقم الهاتف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="pr-10"
          />
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={handleSearch}
          disabled={searching}
        >
          {searching ? 'جاري البحث...' : 'بحث'}
        </Button>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-220px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600">الاسم</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden sm:table-cell">الهاتف</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">البريد</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">الهدف الغذائي</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">الطلبات</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden xl:table-cell">الرصيد</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden xl:table-cell">النقاط</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-gray-400">
                    <User className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا يوجد عملاء</p>
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => (
                  <React.Fragment key={customer.id}>
                    <TableRow
                      className="cursor-pointer hover:bg-emerald-50/50 transition-colors"
                      onClick={() => handleExpand(customer.id)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-emerald-600" />
                          </div>
                          <span className="font-medium text-sm">{customer.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone className="w-3 h-3" />
                          {customer.phone}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Mail className="w-3 h-3" />
                          {customer.email}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="text-sm text-gray-600">
                          {goalLabels[customer.customerProfile?.dietaryGoal || ''] || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="secondary" className="text-xs">{customer._count.orders}</Badge>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <span className="text-sm font-medium text-gray-700">
                          {customer.wallet?.balance.toFixed(0) || 0} ر.س
                        </span>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <Badge className="bg-yellow-100 text-yellow-700 text-xs">
                          <Award className="w-3 h-3 ml-1" />
                          {customer.loyaltyPoints?.points || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {expandedId === customer.id ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Detail */}
                    {expandedId === customer.id && (
                      <TableRow>
                        <TableCell colSpan={8} className="bg-gray-50 p-4">
                          {detailLoading ? (
                            <div className="flex justify-center py-8">
                              <Skeleton className="h-32 w-full max-w-2xl" />
                            </div>
                          ) : customerDetail ? (
                            <div className="max-w-4xl mx-auto space-y-4">
                              {/* Profile Header */}
                              <div className="flex flex-wrap gap-6">
                                <div className="flex-1 min-w-[200px] space-y-3">
                                  <h4 className="font-bold text-sm text-gray-700">الملف الشخصي</h4>
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div className="bg-white rounded-lg p-3 text-center">
                                      <Ruler className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                                      <p className="text-xs text-gray-400">الطول</p>
                                      <p className="font-bold text-sm">{customerDetail.customerProfile?.height || '—'} سم</p>
                                    </div>
                                    <div className="bg-white rounded-lg p-3 text-center">
                                      <Activity className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                                      <p className="text-xs text-gray-400">الوزن</p>
                                      <p className="font-bold text-sm">{customerDetail.customerProfile?.weight || '—'} كغ</p>
                                    </div>
                                    <div className="bg-white rounded-lg p-3 text-center">
                                      <User className="w-4 h-4 mx-auto mb-1 text-purple-500" />
                                      <p className="text-xs text-gray-400">العمر</p>
                                      <p className="font-bold text-sm">{customerDetail.customerProfile?.age || '—'} سنة</p>
                                    </div>
                                    <div className="bg-white rounded-lg p-3 text-center">
                                      <Target className="w-4 h-4 mx-auto mb-1 text-orange-500" />
                                      <p className="text-xs text-gray-400">النشاط</p>
                                      <p className="font-bold text-sm">
                                        {activityLabels[customerDetail.customerProfile?.activityLevel || ''] || '—'}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex-1 min-w-[200px] space-y-3">
                                  <h4 className="font-bold text-sm text-gray-700">المحفظة والنقاط</h4>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-emerald-50 rounded-lg p-3 text-center">
                                      <Wallet className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                                      <p className="text-xs text-gray-500">الرصيد</p>
                                      <p className="font-bold text-sm text-emerald-700">{customerDetail.wallet?.balance.toFixed(0) || 0} ر.س</p>
                                    </div>
                                    <div className="bg-yellow-50 rounded-lg p-3 text-center">
                                      <Award className="w-4 h-4 mx-auto mb-1 text-yellow-600" />
                                      <p className="text-xs text-gray-500">النقاط</p>
                                      <p className="font-bold text-sm text-yellow-700">{customerDetail.loyaltyPoints?.points || 0}</p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                                      <Heart className="w-4 h-4 mx-auto mb-1 text-blue-600" />
                                      <p className="text-xs text-gray-500">الصحة</p>
                                      <p className="font-bold text-sm text-blue-700">{customerDetail.customerProfile?.healthScore || 0}</p>
                                    </div>
                                    <div className="bg-purple-50 rounded-lg p-3 text-center">
                                      <Activity className="w-4 h-4 mx-auto mb-1 text-purple-600" />
                                      <p className="text-xs text-gray-500">التغذية</p>
                                      <p className="font-bold text-sm text-purple-700">{customerDetail.customerProfile?.nutritionScore || 0}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Active Subscriptions */}
                              {customerDetail.subscriptions && customerDetail.subscriptions.length > 0 && (
                                <div>
                                  <h4 className="font-bold text-sm text-gray-700 mb-2">الاشتراكات النشطة</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {customerDetail.subscriptions.map((sub) => (
                                      <Card key={sub.id} className="border border-emerald-200 bg-emerald-50/50 flex-1 min-w-[200px]">
                                        <CardContent className="p-3">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm">{sub.plan.nameAr}</span>
                                            <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">نشط</Badge>
                                          </div>
                                          <div className="text-xs text-gray-500 space-y-0.5">
                                            <p>متبقي: {sub.remainingMeals} وجبة</p>
                                            <p>ينتهي: {new Date(sub.endDate).toLocaleDateString('ar-SA')}</p>
                                          </div>
                                          <Progress
                                            value={(sub.usedMeals / (sub.usedMeals + sub.remainingMeals)) * 100}
                                            className="h-1.5 mt-2"
                                          />
                                        </CardContent>
                                      </Card>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Recent Orders */}
                              {customerDetail.recentOrders && customerDetail.recentOrders.length > 0 && (
                                <div>
                                  <h4 className="font-bold text-sm text-gray-700 mb-2">آخر الطلبات</h4>
                                  <div className="space-y-2">
                                    {customerDetail.recentOrders.map((order) => {
                                      const st = statusMap[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-700' };
                                      return (
                                        <div key={order.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-gray-100">
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                              <span className="text-xs font-mono font-bold text-emerald-600">{order.orderNumber}</span>
                                              <span className="text-xs text-gray-500 truncate">
                                                {order.items.map((i) => `${i.mealName} x${i.quantity}`).join('، ')}
                                              </span>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-sm font-bold">{order.total.toFixed(0)} ر.س</span>
                                            <Badge className={`text-[10px] px-1.5 py-0 ${st.color}`} variant="secondary">
                                              {st.label}
                                            </Badge>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-center text-gray-400 py-4">لم يتم تحميل التفاصيل</p>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}