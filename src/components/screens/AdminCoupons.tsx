'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Ticket, Plus, Power, PowerOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  validFrom: string | null;
  validTo: string | null;
  isActive: boolean;
  appliesTo: string | null;
  createdAt: string;
}

const emptyForm = {
  code: '',
  type: 'percentage',
  value: '',
  minOrder: '',
  maxUses: '',
  validFrom: '',
  validTo: '',
  appliesTo: '',
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchCoupons = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/coupons?active=false');
      const data = await res.json();
      setCoupons(data);
    } catch (err) {
      console.error('Error fetching coupons:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const handleToggle = async (coupon: Coupon) => {
    try {
      const res = await fetch('/api/coupons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: coupon.isActive ? 'تم تعطيل الكوبون' : 'تم تفعيل الكوبون' });
        fetchCoupons();
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في التحديث', variant: 'destructive' });
    }
  };

  const handleSave = async () => {
    if (!form.code || !form.value) return;
    setSaving(true);
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code.toUpperCase(),
          type: form.type,
          value: parseFloat(form.value),
          minOrder: parseFloat(form.minOrder) || 0,
          maxUses: form.maxUses ? parseInt(form.maxUses) : null,
          validFrom: form.validFrom || null,
          validTo: form.validTo || null,
          appliesTo: form.appliesTo || null,
        }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم إنشاء الكوبون' });
        setDialogOpen(false);
        setForm(emptyForm);
        fetchCoupons();
      } else {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error || 'فشل في إنشاء الكوبون', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ غير متوقع', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('ar-SA');
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-10 w-40" />
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-gray-700">إدارة الكوبونات ({coupons.length})</h3>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm(emptyForm); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة كوبون
        </Button>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-240px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600">الكود</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">النوع</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">القيمة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">الحد الأدنى</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">الاستخدام</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">الحد الأقصى</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden xl:table-cell">الصلاحية</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 text-center">تفعيل</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-gray-400">
                    <Ticket className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا توجد كوبونات</p>
                  </TableCell>
                </TableRow>
              ) : (
                coupons.map((coupon) => (
                  <TableRow key={coupon.id} className="hover:bg-gray-50">
                    <TableCell>
                      <span className="font-mono font-bold text-sm text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                        {coupon.code}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {coupon.type === 'percentage' ? 'نسبة %' : 'مبلغ ثابت'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-sm">
                        {coupon.type === 'percentage' ? `${coupon.value}%` : `${coupon.value} ر.س`}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="text-sm text-gray-600">{coupon.minOrder > 0 ? `${coupon.minOrder} ر.س` : '—'}</span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="text-sm">
                        <span className="font-medium">{coupon.usedCount}</span>
                        {coupon.maxUses && <span className="text-gray-400"> / {coupon.maxUses}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600">{coupon.maxUses || 'غير محدود'}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] px-1.5 py-0 ${coupon.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`} variant="secondary">
                        {coupon.isActive ? 'نشط' : 'معطل'}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <div className="text-xs text-gray-500">
                        <p>من: {formatDate(coupon.validFrom)}</p>
                        <p>إلى: {formatDate(coupon.validTo)}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleToggle(coupon)}>
                        {coupon.isActive ? (
                          <PowerOff className="w-3.5 h-3.5 text-red-500" />
                        ) : (
                          <Power className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة كوبون جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>كود الكوبون *</Label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="SAVE20" dir="ltr" className="text-left" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>النوع</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">نسبة مئوية %</SelectItem>
                    <SelectItem value="fixed">مبلغ ثابت</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>القيمة *</Label>
                <Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>الحد الأدنى للطلب</Label>
                <Input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>الحد الأقصى للاستخدام</Label>
                <Input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="فارغ = غير محدود" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>تاريخ البداية</Label>
                <Input type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} dir="ltr" />
              </div>
              <div className="space-y-2">
                <Label>تاريخ الانتهاء</Label>
                <Input type="date" value={form.validTo} onChange={(e) => setForm({ ...form, validTo: e.target.value })} dir="ltr" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>ينطبق على (اختياري)</Label>
              <Input value={form.appliesTo} onChange={(e) => setForm({ ...form, appliesTo: e.target.value })} placeholder="مثال: اشتراكات فقط" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSave}
              disabled={saving || !form.code || !form.value}
            >
              {saving ? 'جاري الحفظ...' : 'إنشاء الكوبون'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}