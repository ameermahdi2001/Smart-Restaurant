'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Clock, MapPin, CreditCard, Star, Package, Search, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { OrderData } from '@/lib/types';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'مؤكد', color: 'bg-blue-100 text-blue-800' },
  preparing: { label: 'قيد التحضير', color: 'bg-indigo-100 text-indigo-800' },
  ready: { label: 'جاهز', color: 'bg-emerald-100 text-emerald-800' },
  out_delivery: { label: 'قيد التوصيل', color: 'bg-orange-100 text-orange-800' },
  delivered: { label: 'تم التسليم', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-800' },
  refunded: { label: 'مسترجع', color: 'bg-gray-100 text-gray-800' },
};

const paymentMethodMap: Record<string, string> = {
  cash: 'كاش',
  online: 'أونلاين',
  wallet: 'محفظة',
};

const typeMap: Record<string, string> = {
  regular: 'عادي',
  subscription: 'اشتراك',
  extra: 'إضافي',
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-4 h-4 ${s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: OrderData }) {
  const [expanded, setExpanded] = useState(false);
  const [rating, setRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const st = statusMap[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };

  const submitReview = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'cust1',
          mealId: order.items[0]?.mealId,
          orderId: order.id,
          rating,
          deliveryRating: deliveryRating || null,
          comment: comment || null,
        }),
      });
      setShowReviewForm(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `منذ ${mins} دقيقة`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `منذ ${hrs} ساعة`;
    return `منذ ${Math.floor(hrs / 24)} يوم`;
  };

  return (
    <Card className="border border-gray-200 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg text-gray-800">{order.orderNumber}</span>
            <Badge className={`${st.color} border-0 text-xs font-medium px-2.5 py-1`}>
              {st.label}
            </Badge>
            <Badge variant="outline" className="text-xs">{typeMap[order.type] || order.type}</Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            {timeAgo(order.createdAt)}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <CreditCard className="w-4 h-4" />
            {paymentMethodMap[order.paymentMethod] || order.paymentMethod}
          </span>
          {order.address && (
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {order.address}
            </span>
          )}
          <span className="font-bold text-emerald-600 text-base">{order.total} ر.س</span>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 mb-2"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
        </button>

        {expanded && (
          <div className="border-t border-gray-100 pt-3 mt-1">
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.mealName}</p>
                    <div className="flex gap-3 mt-1 text-xs text-gray-500">
                      <span>سعرات: {item.calories} كال</span>
                      <span>بروتين: {item.protein} جم</span>
                      <span>كارب: {item.carbs} جم</span>
                      <span>دهون: {item.fats} جم</span>
                    </div>
                    {item.specialNotes && (
                      <p className="text-xs text-amber-600 mt-1">ملاحظات: {item.specialNotes}</p>
                    )}
                  </div>
                  <div className="text-left mr-4">
                    <p className="font-bold text-gray-800">{item.price} ر.س</p>
                    <p className="text-xs text-gray-500">الكمية: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            {order.discount > 0 && (
              <div className="flex justify-between text-sm mt-2 text-red-600">
                <span>الخصم</span>
                <span>-{order.discount} ر.س</span>
              </div>
            )}
            {order.deliveryFee > 0 && (
              <div className="flex justify-between text-sm mt-1 text-gray-600">
                <span>رسوم التوصيل</span>
                <span>{order.deliveryFee} ر.س</span>
              </div>
            )}

            {order.status === 'delivered' && !showReviewForm && (
              <Button
                variant="outline"
                className="mt-3 w-full border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                onClick={() => setShowReviewForm(true)}
              >
                <Star className="w-4 h-4 ml-2" />
                تقييم الطلب
              </Button>
            )}

            {showReviewForm && (
              <div className="mt-3 bg-emerald-50 rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-sm font-medium mb-2">تقييم الوجبة</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} onClick={() => setRating(s)}>
                        <Star
                          className={`w-6 h-6 cursor-pointer ${s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">تقييم التوصيل</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} onClick={() => setDeliveryRating(s)}>
                        <Star
                          className={`w-6 h-6 cursor-pointer ${s <= deliveryRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="w-full border rounded-lg p-2 text-sm resize-none"
                  rows={2}
                  placeholder="أضف تعليقك..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={submitReview}
                  disabled={rating === 0 || submitting}
                >
                  {submitting && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
                  إرسال التقييم
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CustomerOrders() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      let url = '/api/orders?userId=cust1&limit=50';
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.orders || data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filtered = orders.filter((o) =>
    searchQuery === '' || o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="بحث برقم الطلب..."
            className="pr-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="كل الحالات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الحالات</SelectItem>
            <SelectItem value="pending">قيد الانتظار</SelectItem>
            <SelectItem value="confirmed">مؤكد</SelectItem>
            <SelectItem value="preparing">قيد التحضير</SelectItem>
            <SelectItem value="ready">جاهز</SelectItem>
            <SelectItem value="out_delivery">قيد التوصيل</SelectItem>
            <SelectItem value="delivered">تم التسليم</SelectItem>
            <SelectItem value="cancelled">ملغي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">لا توجد طلبات</p>
          <p className="text-gray-400 text-sm mt-1">لم تقم بأي طلبات بعد</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}