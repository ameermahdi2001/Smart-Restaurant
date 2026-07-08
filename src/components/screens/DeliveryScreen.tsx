'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Star, MapPin, Truck, CheckCircle, Phone, User, Clock, Camera, Pen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { OrderData } from '@/lib/types';

interface DeliveryStaff {
  id: string;
  name: string;
  phone: string;
}

function getElapsedTime(createdAt: string): string {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMin = Math.floor((now.getTime() - created.getTime()) / 60000);
  if (diffMin < 1) return 'الآن';
  if (diffMin < 60) return `${diffMin} د`;
  const hr = Math.floor(diffMin / 60);
  const min = diffMin % 60;
  return `${hr}:${String(min).padStart(2, '0')}`;
}

export default function DeliveryScreen() {
  const [readyOrders, setReadyOrders] = useState<OrderData[]>([]);
  const [outOrders, setOutOrders] = useState<OrderData[]>([]);
  const [deliveryStaff, setDeliveryStaff] = useState<DeliveryStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [deliverDialog, setDeliverDialog] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [tip, setTip] = useState('');
  const [signature, setSignature] = useState('');
  const [rating, setRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [readyRes, outRes, staffRes] = await Promise.all([
        fetch('/api/orders?status=ready&limit=50'),
        fetch('/api/orders?status=out_for_delivery&limit=50'),
        fetch('/api/users?role=delivery'),
      ]);
      const readyData = await readyRes.json();
      const outData = await outRes.json();
      const staffData = await staffRes.json();
      setReadyOrders(readyData.orders || []);
      setOutOrders(outData.orders || []);
      setDeliveryStaff(
        (staffData.users || []).map((u: any) => ({ id: u.id, name: u.name, phone: u.phone }))
      );
    } catch (err) {
      console.error('Error fetching delivery data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, 20000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  const handleAssignDriver = async (orderId: string, driverId: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveredBy: driverId, status: 'out_for_delivery' }),
      });
      toast({ title: 'تم بنجاح', description: 'تم تعيين السائق وبدء التوصيل' });
      fetchData();
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في تعيين السائق', variant: 'destructive' });
    }
  };

  const handleDeliver = async () => {
    if (!deliverDialog) return;
    setSubmitting(true);
    try {
      await fetch(`/api/orders/${deliverDialog}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'delivered',
          tip: tip ? parseFloat(tip) : 0,
          rating: rating,
        }),
      });
      toast({ title: 'تم بنجاح', description: 'تم تسليم الطلب' });
      setDeliverDialog(null);
      setOtp('');
      setTip('');
      setSignature('');
      setRating(5);
      setRatingComment('');
      fetchData();
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في تسليم الطلب', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-12 w-full" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
      </div>
    );
  }

  const renderOrderCard = (order: OrderData, isOutDelivery: boolean) => (
    <Card key={order.id} className="border-0 shadow-sm">
      <CardContent className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-emerald-600 font-mono">{order.orderNumber}</span>
            {isOutDelivery && (
              <Badge className="bg-orange-100 text-orange-700 text-[10px]" variant="secondary">قيد التوصيل</Badge>
            )}
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">{getElapsedTime(order.createdAt)}</span>
          </div>
        </div>

        {/* Customer Info */}
        {order.user && (
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-gray-700">
              <User className="w-3.5 h-3.5" />
              <span>{order.user.name}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-500">
              <Phone className="w-3.5 h-3.5" />
              <span dir="ltr">{order.user.phone}</span>
            </div>
          </div>
        )}

        {/* Address */}
        {order.address && (
          <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 p-2.5 rounded-lg">
            <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{order.address}</span>
          </div>
        )}

        {/* Items Summary */}
        <div className="space-y-1">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{item.meal?.nameAr || item.mealName} ×{item.quantity}</span>
            </div>
          ))}
        </div>

        <Separator />

        {/* Total & Actions */}
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-gray-800">{order.total.toFixed(0)} ر.س</span>
          <div className="flex gap-2">
            {!isOutDelivery && deliveryStaff.length > 0 && (
              <Select onValueChange={(v) => handleAssignDriver(order.id, v)}>
                <SelectTrigger className="w-40 h-9 text-xs">
                  <SelectValue placeholder="تعيين سائق" />
                </SelectTrigger>
                <SelectContent>
                  {deliveryStaff.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {!isOutDelivery && (
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 h-9"
                onClick={() => handleAssignDriver(order.id, '')}
              >
                <Truck className="w-3.5 h-3.5 ml-1" />
                بدء التوصيل
              </Button>
            )}
            {isOutDelivery && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 h-9"
                onClick={() => setDeliverDialog(order.id)}
              >
                <CheckCircle className="w-3.5 h-3.5 ml-1" />
                تم التسليم
              </Button>
            )}
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="w-full h-28 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-400">
            <MapPin className="w-6 h-6 mx-auto mb-1" />
            <p className="text-xs">خريطة الموقع</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-3 md:p-4 space-y-4">
      <Tabs defaultValue="ready">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ready" className="text-xs">
            جاهز للتوصيل ({readyOrders.length})
          </TabsTrigger>
          <TabsTrigger value="out" className="text-xs">
            قيد التوصيل ({outOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ready" className="mt-4">
          {readyOrders.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Truck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>لا توجد طلبات جاهزة للتوصيل</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[calc(100vh-220px)]">
              <div className="space-y-4">
                {readyOrders.map((order) => renderOrderCard(order, false))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="out" className="mt-4">
          {outOrders.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Truck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>لا توجد طلبات قيد التوصيل</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[calc(100vh-220px)]">
              <div className="space-y-4">
                {outOrders.map((order) => renderOrderCard(order, true))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>

      {/* Delivery Confirmation Dialog */}
      <Dialog open={!!deliverDialog} onOpenChange={(open) => !open && setDeliverDialog(null)}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تأكيد التسليم</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>رمز التحقق (OTP)</Label>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="أدخل الرمز من العميل"
                className="mt-1.5 text-center tracking-widest"
                maxLength={4}
                dir="ltr"
              />
            </div>

            <div>
              <Label>صورة التسليم (placeholder)</Label>
              <Button variant="outline" className="w-full mt-1.5" disabled>
                <Camera className="w-4 h-4 ml-2" />
                التقاط صورة
              </Button>
            </div>

            <div>
              <Label>توقيع المستلم</Label>
              <div className="mt-1.5 bg-gray-100 rounded-lg h-20 flex items-center justify-center">
                <span className="text-gray-400 text-sm">توقيع المستلم</span>
              </div>
              <Input
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="اسم المستلم"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>البقشيش (اختياري)</Label>
              <Input
                type="number"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                placeholder="0"
                className="mt-1.5"
              />
            </div>

            <Separator />

            <div>
              <Label className="text-sm font-bold">تقييم العميل</Label>
              <div className="flex items-center gap-1 mt-2" dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)}>
                    <Star
                      className={`w-6 h-6 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                  </button>
                ))}
              </div>
              <Textarea
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="ملاحظات (اختياري)"
                rows={2}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeliverDialog(null)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleDeliver}
              disabled={submitting || otp.length < 4}
            >
              {submitting ? 'جاري التأكيد...' : 'تأكيد التسليم'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}