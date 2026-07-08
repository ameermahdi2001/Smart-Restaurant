'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Package, AlertTriangle, XCircle, Pencil, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Ingredient {
  id: string;
  nameAr: string;
  nameEn: string;
  unit: string;
  costPerUnit: number;
  stockQty: number;
  minStock: number;
  supplierId: string | null;
  category: { id: string; nameAr: string; nameEn: string } | null;
}

export default function AdminInventory() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [lowOnly, setLowOnly] = useState(false);
  const [adjustDialog, setAdjustDialog] = useState(false);
  const [selectedIng, setSelectedIng] = useState<Ingredient | null>(null);
  const [adjustType, setAdjustType] = useState<'in' | 'out' | 'set'>('in');
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchInventory = useCallback(async (low = false) => {
    try {
      setLoading(true);
      const url = low ? '/api/inventory?lowStock=true' : '/api/inventory';
      const res = await fetch(url);
      const data = await res.json();
      setIngredients(data.ingredients || []);
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory(lowOnly);
  }, [fetchInventory, lowOnly]);

  const totals = useMemo(() => {
    const total = ingredients.length;
    const low = ingredients.filter((i) => i.stockQty <= i.minStock && i.stockQty > 0).length;
    const empty = ingredients.filter((i) => i.stockQty <= 0).length;
    return { total, low, empty };
  }, [ingredients]);

  const openAdjustDialog = (ing: Ingredient) => {
    setSelectedIng(ing);
    setAdjustType('in');
    setAdjustQty('');
    setAdjustNotes('');
    setAdjustDialog(true);
  };

  const handleAdjust = async () => {
    if (!selectedIng || !adjustQty) return;
    setSaving(true);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredientId: selectedIng.id,
          quantity: parseFloat(adjustQty),
          type: adjustType,
          notes: adjustNotes || undefined,
        }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم تعديل المخزون' });
        setAdjustDialog(false);
        fetchInventory(lowOnly);
      } else {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error || 'فشل في تعديل المخزون', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ غير متوقع', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const getStockStatus = (item: Ingredient) => {
    if (item.stockQty <= 0) return { label: 'نفد', color: 'bg-red-100 text-red-700', rowClass: 'bg-red-50/50' };
    if (item.stockQty <= item.minStock) return { label: 'منخفض', color: 'bg-orange-100 text-orange-700', rowClass: 'bg-orange-50/50' };
    return { label: 'متوفر', color: 'bg-emerald-100 text-emerald-700', rowClass: '' };
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">إجمالي المكونات</p>
              <p className="text-lg font-bold text-gray-800">{totals.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">منخفض المخزون</p>
              <p className="text-lg font-bold text-orange-600">{totals.low}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">نفد المخزون</p>
              <p className="text-lg font-bold text-red-600">{totals.empty}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Button
          variant={lowOnly ? 'default' : 'outline'}
          size="sm"
          className={lowOnly ? 'bg-orange-600 hover:bg-orange-700' : ''}
          onClick={() => setLowOnly(!lowOnly)}
        >
          <Filter className="w-3.5 h-3.5 ml-1" />
          منخفض المخزون
        </Button>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-280px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600">المكون</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الكمية المتاحة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">الوحدة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">تكلفة الوحدة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">الحد الأدنى</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden xl:table-cell">الفئة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 text-center">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ingredients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-gray-400">
                    <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا توجد مكونات</p>
                  </TableCell>
                </TableRow>
              ) : (
                ingredients.map((item) => {
                  const status = getStockStatus(item);
                  return (
                    <TableRow key={item.id} className={`hover:bg-gray-50 ${status.rowClass}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm text-gray-800">{item.nameAr}</p>
                          <p className="text-xs text-gray-400">{item.nameEn}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-bold text-sm ${item.stockQty <= item.minStock ? 'text-red-600' : 'text-gray-700'}`}>
                          {item.stockQty}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="text-sm text-gray-600">{item.unit}</span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="text-sm text-gray-600">{item.costPerUnit} ر.س</span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="text-sm text-gray-600">{item.minStock}</span>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <Badge variant="secondary" className="text-xs">
                          {item.category?.nameAr || '—'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-[10px] px-1.5 py-0 ${status.color}`} variant="secondary">
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openAdjustDialog(item)}
                        >
                          <Pencil className="w-3.5 h-3.5 text-blue-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {/* Adjust Dialog */}
      <Dialog open={adjustDialog} onOpenChange={setAdjustDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل مخزون: {selectedIng?.nameAr}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>نوع التعديل</Label>
              <Select value={adjustType} onValueChange={(v) => setAdjustType(v as 'in' | 'out' | 'set')}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">إضافة</SelectItem>
                  <SelectItem value="out">خصم</SelectItem>
                  <SelectItem value="set">تعيين (قيمة جديدة)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>الكمية</Label>
              <Input
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
                placeholder="0"
                className="mt-1.5"
                min="0"
                step="0.1"
              />
              {selectedIng && (
                <p className="text-xs text-gray-400 mt-1">
                  الكمية الحالية: {selectedIng.stockQty} {selectedIng.unit}
                </p>
              )}
            </div>
            <div>
              <Label>ملاحظات (اختياري)</Label>
              <Textarea
                value={adjustNotes}
                onChange={(e) => setAdjustNotes(e.target.value)}
                placeholder="سبب التعديل..."
                rows={2}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustDialog(false)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleAdjust}
              disabled={saving || !adjustQty}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}