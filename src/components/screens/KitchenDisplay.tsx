'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';
import { OrderData } from '@/lib/types';
import {
  Flame, Clock, Play, Check, ChefHat, UtensilsCrossed,
  Volume2, VolumeX, RefreshCw,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const STATIONS = [
  { id: 'all', label: 'الكل' },
  { id: 'grill', label: 'الشوي' },
  { id: 'salads', label: 'السلطات' },
  { id: 'drinks', label: 'المشروبات' },
  { id: 'packaging', label: 'التغليف' },
];

const STATION_MAP: Record<string, string> = {
  grill: 'الشوي',
  salads: 'السلطات',
  drinks: 'المشروبات',
  packaging: 'التغليف',
};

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

function getElapsedMinutes(createdAt: string): number {
  const now = new Date();
  const created = new Date(createdAt);
  return Math.floor((now.getTime() - created.getTime()) / 60000);
}

const typeMap: Record<string, { label: string; color: string }> = {
  regular: { label: 'عادي', color: 'bg-blue-100 text-blue-700' },
  subscription: { label: 'اشتراك', color: 'bg-purple-100 text-purple-700' },
  extra: { label: 'إضافي', color: 'bg-orange-100 text-orange-700' },
};

export default function KitchenDisplay() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [prevOrderCount, setPrevOrderCount] = useState(0);
  const kitchenStation = useAppStore((s) => s.kitchenStation);
  const setKitchenStation = useAppStore((s) => s.setKitchenStation);
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append('status', 'pending');
      params.append('status', 'confirmed');
      params.append('status', 'preparing');
      params.append('status', 'ready');
      const res = await fetch(`/api/orders?${params.toString()}&limit=50`);
      const data = await res.json();
      setOrders(data.orders || []);

      const newCount = (data.orders || []).length;
      if (soundEnabled && prevOrderCount > 0 && newCount > prevOrderCount) {
        try {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 800;
          gain.gain.value = 0.3;
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } catch {}
      }
      setPrevOrderCount(newCount);
    } catch (err) {
      console.error('Error fetching kitchen orders:', err);
    } finally {
      setLoading(false);
    }
  }, [soundEnabled, prevOrderCount]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Auto-update elapsed time
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchOrders();
      } else {
        toast({ title: 'خطأ', description: 'فشل في تحديث الحالة', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ', variant: 'destructive' });
    }
  };

  const filteredOrders = kitchenStation === 'all'
    ? orders
    : orders.filter((o) =>
        o.items.some((i) => i.station === kitchenStation)
      );

  const getCardBorderColor = (order: OrderData) => {
    const minutes = getElapsedMinutes(order.createdAt);
    if (minutes >= 15) return 'border-2 border-red-500 animate-pulse';
    if (order.status === 'preparing') return 'border-2 border-blue-400';
    if (order.status === 'ready') return 'border-2 border-emerald-500';
    return 'border-2 border-white';
  };

  const parseCustomizations = (customStr: string): string[] => {
    try {
      const obj = JSON.parse(customStr);
      if (Array.isArray(obj)) return obj.map((o: any) => o.nameAr || o.nameEn || JSON.stringify(o));
      return [];
    } catch {
      return [];
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 md:p-4 space-y-3">
      {/* Station Filter Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {STATIONS.map((station) => (
            <Button
              key={station.id}
              size="sm"
              variant={kitchenStation === station.id ? 'default' : 'outline'}
              className={`shrink-0 text-xs ${
                kitchenStation === station.id ? 'bg-emerald-600 hover:bg-emerald-700' : ''
              }`}
              onClick={() => setKitchenStation(station.id)}
            >
              {station.label}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={fetchOrders}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-gray-400" />}
          </Button>
        </div>
      </div>

      {/* Order Count */}
      <div className="flex gap-2">
        <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
          {filteredOrders.length} طلب
        </Badge>
        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
          {filteredOrders.filter((o) => o.status === 'preparing').length} قيد التحضير
        </Badge>
        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700">
          {filteredOrders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length} جديد
        </Badge>
        <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
          {filteredOrders.filter((o) => o.status === 'ready').length} جاهز
        </Badge>
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <ChefHat className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">لا توجد طلبات</p>
          <p className="text-sm">الطلبات الجديدة ستظهر هنا تلقائياً</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredOrders.map((order) => (
            <Card key={order.id} className={`border-0 shadow-sm ${getCardBorderColor(order)} rounded-xl overflow-hidden`}>
              <CardContent className="p-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-emerald-600 font-mono">{order.orderNumber}</span>
                    <Badge className={`text-[10px] px-1.5 py-0 ${typeMap[order.type]?.color || typeMap.regular.color}`} variant="secondary">
                      {typeMap[order.type]?.label || order.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-orange-500">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-bold">{getElapsedTime(order.createdAt)}</span>
                  </div>
                </div>

                {order.user && (
                  <p className="text-xs text-gray-500 mb-2">👤 {order.user.name}</p>
                )}

                {/* Items */}
                <div className="space-y-2 mb-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="bg-gray-50 rounded-lg p-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-800">
                          {item.meal?.nameAr || item.mealName}
                          <Badge variant="secondary" className="text-[10px] mr-1">×{item.quantity}</Badge>
                        </span>
                        {item.station && (
                          <Badge variant="secondary" className="text-[9px] bg-blue-50 text-blue-600">
                            {STATION_MAP[item.station] || item.station}
                          </Badge>
                        )}
                      </div>
                      {/* Customizations */}
                      {item.customizations && item.customizations !== '{}' && (() => {
                        const customList = parseCustomizations(item.customizations);
                        return customList.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {customList.map((c, idx) => (
                              <span key={idx} className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                                {c}
                              </span>
                            ))}
                          </div>
                        ) : null;
                      })()}
                      {item.specialNotes && (
                        <p className="text-[10px] text-red-500 mt-1 font-medium">⚠️ {item.specialNotes}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {(order.status === 'pending' || order.status === 'confirmed') && (
                    <Button
                      className="flex-1 h-9 bg-blue-600 hover:bg-blue-700 text-xs"
                      onClick={() => handleStatusUpdate(order.id, 'preparing')}
                    >
                      <Play className="w-3.5 h-3.5 ml-1" />
                      بدء التحضير
                    </Button>
                  )}
                  {order.status === 'preparing' && (
                    <Button
                      className="flex-1 h-9 bg-emerald-600 hover:bg-emerald-700 text-xs"
                      onClick={() => handleStatusUpdate(order.id, 'ready')}
                    >
                      <Check className="w-3.5 h-3.5 ml-1" />
                      جاهز
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <div className="flex-1 text-center py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-bold">
                      ✅ جاهز للتسليم
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}