'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Search, Phone, User, Mail, CreditCard, ShoppingBag,
  AlertTriangle, Wallet, Award, ClipboardList, Plus, Send,
  Headphones, Activity,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CustomerFull {
  id: string;
  name: string;
  email: string;
  phone: string;
  customerProfile: {
    weight: number | null;
    height: number | null;
    age: number | null;
    activityLevel: string | null;
    dietaryGoal: string | null;
    healthScore: number;
    nutritionScore: number;
  } | null;
  wallet: { balance: number } | null;
  loyaltyPoints: { points: number } | null;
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
  _count: { orders: number; complaints: number };
}

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  preparing: { label: 'قيد التحضير', color: 'bg-blue-100 text-blue-700' },
  ready: { label: 'جاهز', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
};

const complaintStatusMap: Record<string, { label: string; color: string }> = {
  open: { label: 'مفتوح', color: 'bg-red-100 text-red-700' },
  in_progress: { label: 'قيد التنفيذ', color: 'bg-yellow-100 text-yellow-700' },
  resolved: { label: 'محلول', color: 'bg-emerald-100 text-emerald-700' },
};

export default function CallCenterScreen() {
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [customer, setCustomer] = useState<CustomerFull | null>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [callLog, setCallLog] = useState<any[]>([]);

  // Dialogs
  const [orderDialog, setOrderDialog] = useState(false);
  const [complaintDialog, setComplaintDialog] = useState(false);
  const [subDialog, setSubDialog] = useState(false);

  // Order form
  const [orderNotes, setOrderNotes] = useState('');

  // Complaint form
  const [compSubject, setCompSubject] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compPriority, setCompPriority] = useState('medium');
  const [compSaving, setCompSaving] = useState(false);

  const { toast } = useToast();

  const searchCustomer = async () => {
    if (!search.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/customers?phone=${encodeURIComponent(search.trim())}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCustomer(data as CustomerFull);
        // Fetch complaints
        const compRes = await fetch(`/api/complaints?userId=${data.id}`);
        const compData = await compRes.json();
        setComplaints(compData.complaints || []);
      } else {
        setCustomer(null);
        toast({ title: 'غير موجود', description: 'لم يتم العثور على عميل', variant: 'destructive' });
      }
    } catch (err) {
      setCustomer(null);
    } finally {
      setSearching(false);
    }
  };

  const handleCreateComplaint = async () => {
    if (!customer || !compSubject || !compDesc) return;
    setCompSaving(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: customer.id,
          subject: compSubject,
          description: compDesc,
          priority: compPriority,
        }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم تسجيل الشكوى' });
        setComplaintDialog(false);
        setCompSubject('');
        setCompDesc('');
        // Refresh complaints
        const compRes = await fetch(`/api/complaints?userId=${customer.id}`);
        const compData = await compRes.json();
        setComplaints(compData.complaints || []);
      } else {
        toast({ title: 'خطأ', description: 'فشل في تسجيل الشكوى', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ', variant: 'destructive' });
    } finally {
      setCompSaving(false);
    }
  };

  const handleQuickStatusUpdate = async (compId: string, newStatus: string) => {
    try {
      await fetch('/api/complaints', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: compId, status: newStatus }),
      });
      toast({ title: 'تم بنجاح', description: 'تم تحديث الحالة' });
      if (customer) {
        const compRes = await fetch(`/api/complaints?userId=${customer.id}`);
        const compData = await compRes.json();
        setComplaints(compData.complaints || []);
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في التحديث', variant: 'destructive' });
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Search Bar */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1 max-w-md">
              <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="ابحث برقم هاتف العميل..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchCustomer()}
                className="pr-10"
              />
            </div>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={searchCustomer}
              disabled={searching}
            >
              {searching ? 'جاري البحث...' : 'بحث'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {searching ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : customer ? (
        <div className="space-y-4">
          {/* Customer Profile Card */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Headphones className="w-4 h-4 text-emerald-600" />
                ملف العميل
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Profile Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <User className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{customer.name}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{customer.phone}</span>
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{customer.email}</span>
                      </div>
                    </div>
                  </div>

                  {customer.customerProfile && (
                    <div className="grid grid-cols-4 gap-2">
                      <div className="bg-blue-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">الطول</p>
                        <p className="text-sm font-bold">{customer.customerProfile.height || '—'}</p>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">الوزن</p>
                        <p className="text-sm font-bold">{customer.customerProfile.weight || '—'}</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">العمر</p>
                        <p className="text-sm font-bold">{customer.customerProfile.age || '—'}</p>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">النشاط</p>
                        <p className="text-sm font-bold">{customer.customerProfile.activityLevel || '—'}</p>
                      </div>
                    </div>
                  )}

                  {/* Wallet & Points */}
                  <div className="flex gap-3">
                    <div className="flex items-center gap-2 bg-emerald-50 rounded-lg px-3 py-2">
                      <Wallet className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="text-[10px] text-gray-500">المحفظة</p>
                        <p className="font-bold text-sm text-emerald-700">{customer.wallet?.balance?.toFixed(0) || 0} ر.س</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-yellow-50 rounded-lg px-3 py-2">
                      <Award className="w-4 h-4 text-yellow-600" />
                      <div>
                        <p className="text-[10px] text-gray-500">النقاط</p>
                        <p className="font-bold text-sm text-yellow-700">{customer.loyaltyPoints?.points || 0}</p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-xs" onClick={() => setOrderDialog(true)}>
                      <Plus className="w-3.5 h-3.5 ml-1" />
                      إنشاء طلب
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs text-red-600 border-red-200" onClick={() => setComplaintDialog(true)}>
                      <AlertTriangle className="w-3.5 h-3.5 ml-1" />
                      تسجيل شكوى
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => setSubDialog(true)}>
                      <CreditCard className="w-3.5 h-3.5 ml-1" />
                      متابعة اشتراك
                    </Button>
                  </div>
                </div>

                {/* Subscriptions */}
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    الاشتراكات ({customer.subscriptions?.length || 0})
                  </h4>
                  {customer.subscriptions && customer.subscriptions.length > 0 ? (
                    <div className="space-y-2">
                      {customer.subscriptions.map((sub) => (
                        <Card key={sub.id} className="border border-emerald-200">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-sm">{sub.plan.nameAr}</span>
                              <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">نشط</Badge>
                            </div>
                            <div className="text-xs text-gray-500 space-y-0.5">
                              <p>متبقي: <span className="font-bold text-emerald-700">{sub.remainingMeals}</span> وجبة</p>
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
                  ) : (
                    <p className="text-sm text-gray-400">لا توجد اشتراكات</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-600" />
                الطلبات الأخيرة
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {customer.recentOrders && customer.recentOrders.length > 0 ? (
                <div className="space-y-2">
                  {customer.recentOrders.map((order) => {
                    const st = statusMap[order.status] || statusMap.pending;
                    return (
                      <div key={order.id} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50">
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-mono font-bold text-emerald-600">{order.orderNumber}</span>
                          <p className="text-xs text-gray-500 truncate mt-0.5">
                            {order.items.map((i) => `${i.mealName} ×${i.quantity}`).join('، ')}
                          </p>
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
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد طلبات</p>
              )}
            </CardContent>
          </Card>

          {/* Complaints */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2 px-4 pt-4">
              <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                الشكاوى ({complaints.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {complaints.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد شكاوى</p>
              ) : (
                <div className="space-y-2">
                  {complaints.map((comp: any) => {
                    const cs = complaintStatusMap[comp.status] || complaintStatusMap.open;
                    return (
                      <div key={comp.id} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-800">{comp.subject}</p>
                          <p className="text-xs text-gray-500">{comp.description.slice(0, 60)}...</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge className={`text-[10px] px-1.5 py-0 ${cs.color}`} variant="secondary">
                            {cs.label}
                          </Badge>
                          {comp.status === 'open' && (
                            <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => handleQuickStatusUpdate(comp.id, 'in_progress')}>
                              متابعة
                            </Button>
                          )}
                          {comp.status === 'in_progress' && (
                            <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => handleQuickStatusUpdate(comp.id, 'resolved')}>
                              حل
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <Headphones className="w-10 h-10 text-emerald-300" />
          </div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">الكول سنتر</h3>
          <p className="text-gray-500 max-w-sm">ابحث عن عميل برقم الهاتف للبدء</p>
        </div>
      )}

      {/* Create Order Dialog */}
      <Dialog open={orderDialog} onOpenChange={setOrderDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء طلب</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500">سيتم إنشاء طلب عادي. استخدم شاشة الكاشير لاختيار وجبات محددة.</p>
          <div>
            <Label>ملاحظات</Label>
            <Textarea value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} placeholder="ملاحظات الطلب..." rows={2} className="mt-1.5" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOrderDialog(false)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                toast({ title: 'تنبيه', description: 'يرجى استخدام شاشة الكاشير لإنشاء طلب كامل' });
                setOrderDialog(false);
              }}
            >
              إنشاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complaint Dialog */}
      <Dialog open={complaintDialog} onOpenChange={setComplaintDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تسجيل شكوى جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>الموضوع *</Label>
              <Input value={compSubject} onChange={(e) => setCompSubject(e.target.value)} placeholder="موضوع الشكوى" className="mt-1.5" />
            </div>
            <div>
              <Label>الوصف *</Label>
              <Textarea value={compDesc} onChange={(e) => setCompDesc(e.target.value)} placeholder="تفاصيل الشكوى..." rows={3} className="mt-1.5" />
            </div>
            <div>
              <Label>الأولوية</Label>
              <Select value={compPriority} onValueChange={setCompPriority}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">منخفض</SelectItem>
                  <SelectItem value="medium">متوسط</SelectItem>
                  <SelectItem value="high">عالي</SelectItem>
                  <SelectItem value="critical">عاجل</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComplaintDialog(false)}>إلغاء</Button>
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={handleCreateComplaint}
              disabled={compSaving || !compSubject || !compDesc}
            >
              {compSaving ? 'جاري التسجيل...' : 'تسجيل الشكوى'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Subscription Tracking Dialog */}
      <Dialog open={subDialog} onOpenChange={setSubDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>متابعة الاشتراك</DialogTitle>
          </DialogHeader>
          {customer && customer.subscriptions && customer.subscriptions.length > 0 ? (
            <div className="space-y-4">
              {customer.subscriptions.map((sub) => (
                <Card key={sub.id} className="border border-emerald-200">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{sub.plan.nameAr}</span>
                      <Badge className="bg-emerald-100 text-emerald-700">نشط</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-gray-500">النوع:</span> {sub.plan.type}</div>
                      <div><span className="text-gray-500">السعر:</span> {sub.plan.price} ر.س</div>
                      <div><span className="text-gray-500">الوجبات/يوم:</span> {sub.plan.mealsPerDay}</div>
                      <div><span className="text-gray-500">مدة الاشتراك:</span> {sub.plan.daysCount} يوم</div>
                      <div><span className="text-gray-500">تاريخ البداية:</span> {new Date(sub.startDate).toLocaleDateString('ar-SA')}</div>
                      <div><span className="text-gray-500">تاريخ النهاية:</span> {new Date(sub.endDate).toLocaleDateString('ar-SA')}</div>
                      <div><span className="text-gray-500">المستخدمة:</span> {sub.usedMeals} وجبة</div>
                      <div><span className="text-gray-500">المتبقية:</span> <span className="font-bold text-emerald-700">{sub.remainingMeals}</span> وجبة</div>
                    </div>
                    <Progress
                      value={(sub.usedMeals / (sub.usedMeals + sub.remainingMeals)) * 100}
                      className="h-2"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">لا توجد اشتراكات نشطة</p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubDialog(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}