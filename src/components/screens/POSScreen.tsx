'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Wallet,
  Clock, DollarSign, X, User, Phone, CalendarCheck, CalendarX,
  UtensilsCrossed, Zap, Receipt,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/lib/store';
import { MealData } from '@/lib/types';

interface POSItem {
  tempId: string;
  mealId: string;
  mealName: string;
  price: number;
  quantity: number;
  calories: number;
  protein: number;
  customizations: string;
  specialNotes: string;
  dailyMenuMealId: string;
}

interface ShiftData {
  id: string;
  active: boolean;
  openedAt: string;
  openingBalance: number;
  calculated?: {
    totalSales: number;
    totalCash: number;
    totalOnline: number;
    orderCount: number;
  };
}

interface CustomerInfo {
  id: string;
  name: string;
  phone: string;
  wallet: { balance: number } | null;
  subscriptions: {
    id: string;
    plan: { nameAr: string };
    remainingMeals: number;
    status: string;
  }[];
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  total: number;
  status: string;
  createdAt: string;
  user: { name: string } | null;
}

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'مؤكد', color: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'قيد التحضير', color: 'bg-blue-100 text-blue-700' },
  ready: { label: 'جاهز', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
};

const CASHIER_ID = 'pos-cashier-1';

export default function POSScreen() {
  const [shift, setShift] = useState<ShiftData | null>(null);
  const [shiftLoading, setShiftLoading] = useState(true);
  const [openShiftDialog, setOpenShiftDialog] = useState(false);
  const [openBalance, setOpenBalance] = useState('');
  const [meals, setMeals] = useState<MealData[]>([]);
  const [mealsLoading, setMealsLoading] = useState(true);
  const [posItems, setPosItems] = useState<POSItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [orderType, setOrderType] = useState<'regular' | 'subscription' | 'extra'>('regular');
  const [subscriptionId, setSubscriptionId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customer, setCustomer] = useState<CustomerInfo | null>(null);
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [closeShiftDialog, setCloseShiftDialog] = useState(false);
  const { toast } = useToast();

  const fetchShift = useCallback(async () => {
    try {
      const res = await fetch(`/api/shift?cashierId=${CASHIER_ID}`);
      const data = await res.json();
      setShift(data.active ? data : null);
    } catch (err) {
      setShift(null);
    } finally {
      setShiftLoading(false);
    }
  }, []);

  const fetchMeals = useCallback(async () => {
    try {
      setMealsLoading(true);
      const res = await fetch('/api/daily-menu');
      const data = await res.json();
      if (data.meals && data.meals.length > 0) {
        const mapped: MealData[] = data.meals.map((dmm: any) => ({
          id: dmm.meal.id,
          nameAr: dmm.meal.nameAr,
          nameEn: dmm.meal.nameEn,
          descriptionAr: dmm.meal.descriptionAr || '',
          image: dmm.meal.image,
          basePrice: dmm.priceOverride ?? dmm.meal.basePrice,
          calories: dmm.meal.calories,
          protein: dmm.meal.protein,
          carbs: dmm.meal.carbs,
          fats: dmm.meal.fats,
          fiber: dmm.meal.fiber,
          prepTime: dmm.meal.prepTime,
          avgRating: dmm.meal.avgRating,
          category: dmm.meal.category,
          mealOptions: dmm.meal.mealOptions || [],
          _maxQty: dmm.maxQty,
          _currentQty: dmm.currentQty,
          _remaining: (dmm.maxQty || 50) - (dmm.currentQty || 0),
          _priceOverride: dmm.priceOverride,
          _dailyMenuMealId: dmm.id,
        }));
        setMeals(mapped);
      } else {
        setMeals([]);
      }
    } catch (err) {
      setMeals([]);
    } finally {
      setMealsLoading(false);
    }
  }, []);

  const fetchRecentOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders?limit=10');
      const data = await res.json();
      setRecentOrders(data.orders || []);
    } catch (err) {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchShift();
    fetchMeals();
    fetchRecentOrders();
  }, [fetchShift, fetchMeals, fetchRecentOrders]);

  const handleOpenShift = async () => {
    if (!openBalance) return;
    try {
      const res = await fetch('/api/shift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cashierId: CASHIER_ID, openingBalance: parseFloat(openBalance) }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم فتح الشيفت' });
        setOpenShiftDialog(false);
        fetchShift();
      } else {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error, variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في فتح الشيفت', variant: 'destructive' });
    }
  };

  const handleCloseShift = async () => {
    if (!shift) return;
    try {
      const res = await fetch('/api/shift', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId: shift.id }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم إغلاق الشيفت' });
        setCloseShiftDialog(false);
        setShift(null);
        fetchShift();
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في إغلاق الشيفت', variant: 'destructive' });
    }
  };

  const searchCustomer = async () => {
    if (!customerSearch.trim()) return;
    setSearchingCustomer(true);
    try {
      const res = await fetch(`/api/customers?phone=${encodeURIComponent(customerSearch.trim())}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCustomer(data);
      } else {
        setCustomer(null);
        toast({ title: 'غير موجود', description: 'لم يتم العثور على عميل بهذا الرقم', variant: 'destructive' });
      }
    } catch (err) {
      setCustomer(null);
    } finally {
      setSearchingCustomer(false);
    }
  };

  const addMealToOrder = (meal: MealData) => {
    const existing = posItems.find((i) => i.mealId === meal.id);
    if (existing) {
      setPosItems(posItems.map((i) =>
        i.mealId === meal.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setPosItems([
        ...posItems,
        {
          tempId: `pos-${meal.id}-${Date.now()}`,
          mealId: meal.id,
          mealName: meal.nameAr,
          price: meal.basePrice,
          quantity: 1,
          calories: meal.calories,
          protein: meal.protein,
          customizations: '{}',
          specialNotes: '',
          dailyMenuMealId: meal._dailyMenuMealId || '',
        },
      ]);
    }
  };

  const updateQty = (tempId: string, delta: number) => {
    setPosItems((prev) => {
      const updated = prev.map((i) =>
        i.tempId === tempId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
      );
      return updated.filter((i) => i.quantity > 0);
    });
  };

  const removeItem = (tempId: string) => {
    setPosItems(posItems.filter((i) => i.tempId !== tempId));
  };

  const subtotal = useMemo(() => posItems.reduce((sum, i) => sum + i.price * i.quantity, 0), [posItems]);
  const total = subtotal - discount;

  const handleConfirm = async () => {
    if (posItems.length === 0) return;
    setSubmitting(true);
    try {
      const items = posItems.map((i) => ({
        mealId: i.mealId,
        mealName: i.mealName,
        price: i.price,
        quantity: i.quantity,
        calories: i.calories,
        protein: i.protein,
        carbs: 0,
        fats: 0,
        customizations: i.customizations,
        specialNotes: i.specialNotes || null,
      }));

      const body: any = {
        items,
        type: orderType,
        paymentMethod,
        notes: orderNotes || undefined,
        createdById: CASHIER_ID,
        couponCode: couponCode || undefined,
      };

      if (customer) body.userId = customer.id;
      if (orderType === 'subscription' && subscriptionId) body.subscriptionId = subscriptionId;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم إنشاء الطلب' });
        setPosItems([]);
        setCouponCode('');
        setDiscount(0);
        setOrderNotes('');
        fetchRecentOrders();
        fetchShift();
      } else {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error || 'فشل في إنشاء الطلب', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ غير متوقع', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (shiftLoading) {
    return <div className="p-4"><Skeleton className="h-20 w-full" /></div>;
  }

  // No open shift
  if (!shift) {
    return (
      <div className="p-4 md:p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
          <Receipt className="w-10 h-10 text-emerald-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">لا يوجد شيفت مفتوح</h3>
        <p className="text-gray-500 mb-6">قم بفتح شيفت جديد لبدء استقبال الطلبات</p>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setOpenShiftDialog(true)}>
          <CalendarCheck className="w-5 h-5 ml-2" />
          فتح شيفت
        </Button>

        <Dialog open={openShiftDialog} onOpenChange={setOpenShiftDialog}>
          <DialogContent className="max-w-sm" dir="rtl">
            <DialogHeader>
              <DialogTitle>فتح شيفت جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>الرصيد الافتتاحي (ر.س)</Label>
                <Input
                  type="number"
                  value={openBalance}
                  onChange={(e) => setOpenBalance(e.target.value)}
                  placeholder="0"
                  className="mt-1.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenShiftDialog(false)}>إلغاء</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleOpenShift} disabled={!openBalance}>
                فتح الشيفت
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="p-3 md:p-4 space-y-3">
      {/* Shift Info Bar */}
      <Card className="border-0 shadow-sm bg-emerald-600 text-white">
        <CardContent className="p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="text-sm">بدأ: {new Date(shift.openedAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="text-sm font-bold">{shift.calculated?.totalSales?.toFixed(0) || 0} ر.س</span>
            </div>
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm">{shift.calculated?.orderCount || 0} طلب</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-white/30 text-white hover:bg-white/10"
            onClick={() => setCloseShiftDialog(true)}
          >
            <CalendarX className="w-3.5 h-3.5 ml-1" />
            إغلاق الشيفت
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-3">
        {/* Left Panel - Order Creation */}
        <div className="lg:col-span-7 space-y-3">
          {/* Customer Search */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="ابحث عن عميل بالهاتف..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && searchCustomer()}
                    className="pr-10 h-9"
                  />
                </div>
                <Button size="sm" onClick={searchCustomer} disabled={searchingCustomer} variant="outline">
                  بحث
                </Button>
                {customer && (
                  <Button size="sm" variant="ghost" onClick={() => setCustomer(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {customer && (
                <div className="mt-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center">
                        <User className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{customer.name}</p>
                        <p className="text-xs text-gray-500">{customer.phone}</p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-xs">
                      <div className="text-center">
                        <p className="text-gray-400">المحفظة</p>
                        <p className="font-bold text-emerald-700">{customer.wallet?.balance?.toFixed(0) || 0} ر.س</p>
                      </div>
                      {customer.subscriptions.length > 0 && (
                        <div className="text-center">
                          <p className="text-gray-400">الاشتراك</p>
                          <p className="font-bold text-blue-700">{customer.subscriptions[0].remainingMeals} وجبة</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {customer.subscriptions.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant={orderType === 'regular' ? 'default' : 'outline'}
                        className={orderType === 'regular' ? 'bg-emerald-600 hover:bg-emerald-700 text-xs h-7' : 'text-xs h-7'}
                        onClick={() => setOrderType('regular')}
                      >
                        طلب عادي
                      </Button>
                      <Button
                        size="sm"
                        variant={orderType === 'extra' ? 'default' : 'outline'}
                        className={orderType === 'extra' ? 'bg-blue-600 hover:bg-blue-700 text-xs h-7' : 'text-xs h-7'}
                        onClick={() => {
                          setOrderType('extra');
                          if (customer.subscriptions[0]) {
                            setSubscriptionId(customer.subscriptions[0].id);
                          }
                        }}
                      >
                        وجبة إضافية (مشترك)
                      </Button>
                      <Button
                        size="sm"
                        variant={orderType === 'subscription' ? 'default' : 'outline'}
                        className={orderType === 'subscription' ? 'bg-purple-600 hover:bg-purple-700 text-xs h-7' : 'text-xs h-7'}
                        onClick={() => {
                          setOrderType('subscription');
                          if (customer.subscriptions[0]) {
                            setSubscriptionId(customer.subscriptions[0].id);
                          }
                        }}
                      >
                        <Zap className="w-3 h-3 ml-1" />
                        استخدام اشتراك
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Type (if no customer) */}
          {!customer && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={orderType === 'regular' ? 'default' : 'outline'}
                className={orderType === 'regular' ? 'bg-emerald-600 hover:bg-emerald-700 text-xs' : 'text-xs'}
                onClick={() => setOrderType('regular')}
              >
                طلب عادي
              </Button>
            </div>
          )}

          {/* Daily Menu Meals Grid */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-3">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
                منيو اليوم ({meals.length} وجبة)
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {mealsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
                </div>
              ) : meals.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">لا يوجد منيو يومي مفتوح</p>
              ) : (
                <ScrollArea className="max-h-[40vh]">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {meals.map((meal) => {
                      const remaining = meal._remaining || 0;
                      return (
                        <button
                          key={meal.id}
                          className={`p-3 rounded-lg border text-right transition-all hover:shadow-md ${
                            remaining <= 0
                              ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                              : 'border-emerald-100 bg-white hover:border-emerald-300'
                          }`}
                          onClick={() => remaining > 0 && addMealToOrder(meal)}
                          disabled={remaining <= 0}
                        >
                          <p className="text-sm font-medium text-gray-800 line-clamp-1">{meal.nameAr}</p>
                          <p className="text-xs text-gray-400 line-clamp-1">{meal.descriptionAr}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm font-bold text-emerald-600">{meal.basePrice} ر.س</span>
                            <Badge
                              variant="secondary"
                              className={`text-[10px] ${
                                remaining <= 5 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {remaining <= 0 ? 'نفدت' : `متبقي ${remaining}`}
                            </Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-3">
              <CardTitle className="text-xs font-bold text-gray-500">آخر الطلبات</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {recentOrders.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-3">لا توجد طلبات بعد</p>
                ) : (
                  recentOrders.map((order) => {
                    const st = statusMap[order.status] || statusMap.pending;
                    return (
                      <div key={order.id} className="flex items-center justify-between p-2 rounded bg-gray-50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-emerald-600">{order.orderNumber}</span>
                          <span className="text-xs text-gray-500">{order.user?.name || 'عميل'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold">{order.total.toFixed(0)} ر.س</span>
                          <Badge className={`text-[9px] px-1 py-0 ${st.color}`} variant="secondary">{st.label}</Badge>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Order Summary */}
        <div className="lg:col-span-3">
          <Card className="border-0 shadow-sm sticky top-20">
            <CardHeader className="pb-2 px-4 pt-3">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-emerald-600" />
                ملخص الطلب ({posItems.length} عنصر)
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {/* Items */}
              <ScrollArea className="max-h-48">
                <div className="space-y-2">
                  {posItems.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">السلة فارغة</p>
                  ) : (
                    posItems.map((item) => (
                      <div key={item.tempId} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-800 truncate">{item.mealName}</p>
                          <p className="text-xs text-gray-400">{item.price} × {item.quantity} = {(item.price * item.quantity).toFixed(0)} ر.س</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQty(item.tempId, 1)}>
                            <Plus className="w-3 h-3" />
                          </Button>
                          <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQty(item.tempId, -1)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeItem(item.tempId)}>
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>

              <Separator />

              {/* Coupon */}
              <div className="flex gap-2">
                <Input
                  placeholder="كود الخصم"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="h-8 text-xs"
                  dir="ltr"
                />
              </div>

              {/* Totals */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal.toFixed(2)} ر.س</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>الخصم</span>
                    <span>-{discount.toFixed(2)} ر.س</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-gray-800 text-base">
                  <span>الإجمالي</span>
                  <span className="text-emerald-600">{total.toFixed(2)} ر.س</span>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <Label className="text-xs">طريقة الدفع</Label>
                <div className="flex gap-2 mt-1.5">
                  <Button
                    size="sm"
                    variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                    className={`flex-1 text-xs h-8 ${paymentMethod === 'cash' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
                    onClick={() => setPaymentMethod('cash')}
                  >
                    <DollarSign className="w-3 h-3 ml-1" />
                    كاش
                  </Button>
                  <Button
                    size="sm"
                    variant={paymentMethod === 'online' ? 'default' : 'outline'}
                    className={`flex-1 text-xs h-8 ${paymentMethod === 'online' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                    onClick={() => setPaymentMethod('online')}
                  >
                    <CreditCard className="w-3 h-3 ml-1" />
                    أونلاين
                  </Button>
                  <Button
                    size="sm"
                    variant={paymentMethod === 'wallet' ? 'default' : 'outline'}
                    className={`flex-1 text-xs h-8 ${paymentMethod === 'wallet' ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
                    onClick={() => setPaymentMethod('wallet')}
                    disabled={!customer || !customer.wallet?.balance}
                  >
                    <Wallet className="w-3 h-3 ml-1" />
                    محفظة
                  </Button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label className="text-xs">ملاحظات</Label>
                <Input
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="ملاحظات إضافية..."
                  className="h-8 text-xs mt-1.5"
                />
              </div>

              {/* Confirm */}
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 h-10"
                onClick={handleConfirm}
                disabled={posItems.length === 0 || submitting}
              >
                {submitting ? 'جاري التأكيد...' : 'تأكيد الطلب'}
              </Button>
              {posItems.length > 0 && (
                <Button variant="outline" className="w-full h-8 text-xs" onClick={() => { setPosItems([]); setCouponCode(''); setDiscount(0); }}>
                  إلغاء
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Close Shift Dialog */}
      <Dialog open={closeShiftDialog} onOpenChange={setCloseShiftDialog}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>إغلاق الشيفت</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">الرصيد الافتتاحي</span><span>{shift.openingBalance} ر.س</span></div>
              <div className="flex justify-between"><span className="text-gray-500">المبيعات النقدية</span><span>{shift.calculated?.totalCash?.toFixed(0) || 0} ر.س</span></div>
              <div className="flex justify-between"><span className="text-gray-500">المبيعات الأونلاين</span><span>{shift.calculated?.totalOnline?.toFixed(0) || 0} ر.س</span></div>
              <Separator />
              <div className="flex justify-between font-bold"><span>إجمالي المبيعات</span><span className="text-emerald-600">{shift.calculated?.totalSales?.toFixed(0) || 0} ر.س</span></div>
              <div className="flex justify-between font-bold"><span>عدد الطلبات</span><span>{shift.calculated?.orderCount || 0}</span></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseShiftDialog(false)}>إلغاء</Button>
            <Button className="bg-red-600 hover:bg-red-700" onClick={handleCloseShift}>
              تأكيد إغلاق الشيفت
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}