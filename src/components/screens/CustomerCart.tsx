'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { CartItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  Tag,
  Truck,
  MapPin,
  Wallet,
  Banknote,
  Smartphone,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

type PaymentMethod = 'cash' | 'online' | 'wallet';
type DeliveryType = 'delivery' | 'pickup';

export default function CustomerCart() {
  const { cart, removeFromCart, updateCartQuantity, clearCart, cartTotal, setCurrentScreen } = useAppStore();
  const { toast } = useToast();

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponResult, setCouponResult] = useState<{ discount: number; code: string } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cartTotal();
  const discount = couponResult?.discount || 0;
  const deliveryFee = deliveryType === 'delivery' ? 15 : 0;
  const total = subtotal - discount + deliveryFee;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await fetch(`/api/coupons?code=${encodeURIComponent(couponCode.trim())}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderTotal: subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setCouponResult({ discount: data.discountAmount, code: couponCode.trim().toUpperCase() });
        toast({ title: 'تم تطبيق الكوبون', description: `خصم ${data.discountAmount.toFixed(2)} ر.س` });
      } else {
        setCouponError(data.error || 'كوبون غير صالح');
        setCouponResult(null);
      }
    } catch {
      setCouponError('حدث خطأ في التحقق من الكوبون');
      setCouponResult(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (deliveryType === 'delivery' && !address.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال عنوان التوصيل', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'cust_demo_001',
          type: deliveryType === 'delivery' ? 'delivery' : 'pickup',
          paymentMethod,
          address: deliveryType === 'delivery' ? address : null,
          notes: notes || null,
          couponCode: couponResult?.code || null,
          items: cart.map((item) => ({
            mealId: item.mealId,
            mealName: item.nameAr,
            price: item.price,
            quantity: item.quantity,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fats: item.fats,
            customizations: JSON.stringify(item.customizations || {}),
            specialNotes: null,
            station: null,
          })),
        }),
      });
      if (res.ok) {
        clearCart();
        setCouponResult(null);
        setCouponCode('');
        toast({ title: 'تم إرسال الطلب بنجاح! ✅' });
        setCurrentScreen('customer-orders');
      } else {
        const data = await res.json();
        toast({ title: 'خطأ', description: data.error || 'فشل إرسال الطلب', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ في إرسال الطلب', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
          <ShoppingCart className="w-10 h-10 text-emerald-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">السلة فارغة</h3>
        <p className="text-gray-500 mb-6">لم تضف أي وجبات بعد. تصفح المنيو وأضف وجباتك المفضلة!</p>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => setCurrentScreen('customer-menu')}
        >
          تصفح المنيو
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-gray-700">
              عناصر السلة ({cart.length})
            </h3>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={clearCart}>
              <Trash2 className="w-4 h-4 ml-1" />
              إفراغ السلة
            </Button>
          </div>

          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-3">
              {cart.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  onUpdateQty={(qty) => updateCartQuantity(item.id, qty)}
                  onRemove={() => removeFromCart(item.id)}
                />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ملخص الطلب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Delivery Type */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">نوع الاستلام</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={deliveryType === 'delivery' ? 'default' : 'outline'}
                    className={deliveryType === 'delivery' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                    size="sm"
                    onClick={() => setDeliveryType('delivery')}
                  >
                    <Truck className="w-4 h-4 ml-1" />
                    توصيل
                  </Button>
                  <Button
                    variant={deliveryType === 'pickup' ? 'default' : 'outline'}
                    className={deliveryType === 'pickup' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                    size="sm"
                    onClick={() => setDeliveryType('pickup')}
                  >
                    <MapPin className="w-4 h-4 ml-1" />
                    استلام
                  </Button>
                </div>
              </div>

              {/* Address */}
              {deliveryType === 'delivery' && (
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1.5 block">عنوان التوصيل</label>
                  <Input
                    placeholder="أدخل عنوان التوصيل..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              )}

              {/* Payment Method */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">طريقة الدفع</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { method: 'cash' as const, label: 'كاش', icon: Banknote },
                    { method: 'online' as const, label: 'أونلاين', icon: Smartphone },
                    { method: 'wallet' as const, label: 'محفظة', icon: Wallet },
                  ]).map(({ method, label, icon: Icon }) => (
                    <Button
                      key={method}
                      variant={paymentMethod === method ? 'default' : 'outline'}
                      className={paymentMethod === method ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                      size="sm"
                      onClick={() => setPaymentMethod(method)}
                    >
                      <Icon className="w-3.5 h-3.5 ml-1" />
                      <span className="text-xs">{label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Coupon */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-1.5 block">كوبون خصم</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="كود الكوبون"
                    value={couponCode}
                    onChange={(e) => { setCouponCode(e.target.value); setCouponError(''); }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                  >
                    {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tag className="w-4 h-4 ml-1" />}
                    تطبيق
                  </Button>
                </div>
                {couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
                {couponResult && (
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    تم تطبيق خصم {couponResult.discount.toFixed(2)} ر.س
                  </p>
                )}
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal.toFixed(2)} ر.س</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>الخصم</span>
                    <span>-{discount.toFixed(2)} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>رسوم التوصيل</span>
                  <span>{deliveryFee > 0 ? `${deliveryFee} ر.س` : 'مجاني'}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>الإجمالي</span>
                  <span className="text-emerald-600">{total.toFixed(2)} ر.س</span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-1.5 block">ملاحظات على الطلب</label>
                <Textarea
                  placeholder="أي ملاحظات إضافية..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />
              </div>

              {/* Submit */}
              <Button
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 font-bold"
                onClick={handlePlaceOrder}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    إرسال الطلب
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CartItemCard({
  item,
  onUpdateQty,
  onRemove,
}: {
  item: CartItem;
  onUpdateQty: (qty: number) => void;
  onRemove: () => void;
}) {
  const customSummary = Array.isArray(item.customizations)
    ? item.customizations.map((c: any) => c.nameAr).join('، ')
    : '';

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {/* Meal icon placeholder */}
          <div className="w-16 h-16 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
            <span className="text-2xl">🍽️</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-bold text-sm text-gray-800 truncate">{item.nameAr}</h4>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-gray-400 hover:text-red-500 shrink-0"
                onClick={onRemove}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>

            {customSummary && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{customSummary}</p>
            )}

            {/* Nutrition mini bar */}
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] text-orange-500">{Math.round(item.calories)} سعرة</span>
              <span className="text-[10px] text-red-500">{Math.round(item.protein)}غ ب</span>
              <span className="text-[10px] text-blue-500">{Math.round(item.carbs)}غ ك</span>
              <span className="text-[10px] text-yellow-500">{Math.round(item.fats)}غ د</span>
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onUpdateQty(item.quantity - 1)}
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <span className="font-bold text-sm w-6 text-center">{item.quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onUpdateQty(item.quantity + 1)}
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
              <div className="text-left">
                <span className="text-emerald-600 font-bold text-sm">{item.price} ر.س</span>
                {item.quantity > 1 && (
                  <p className="text-[10px] text-gray-400">
                    {(item.price * item.quantity).toFixed(2)} ر.س
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}