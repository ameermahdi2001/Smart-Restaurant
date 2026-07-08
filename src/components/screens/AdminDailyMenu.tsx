'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CalendarPlus, ChefHat, X, Package, Check, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DailyMenuMeal {
  id: string;
  mealId: string;
  maxQty: number;
  currentQty: number;
  priceOverride: number | null;
  meal: {
    id: string;
    nameAr: string;
    nameEn: string;
    basePrice: number;
    calories: number;
    protein: number;
    category: { id: string; nameAr: string; nameEn: string } | null;
    ingredients: {
      ingredient: {
        nameAr: string;
        unit: string;
      };
      quantity: number;
    }[];
  };
  remainingQty?: number;
}

interface DailyMenuData {
  id: string;
  date: string;
  isOpen: boolean;
  status: string;
  meals: DailyMenuMeal[];
}

interface MealOption {
  id: string;
  nameAr: string;
  nameEn: string;
  basePrice: number;
  category: { id: string; nameAr: string; nameEn: string } | null;
}

export default function AdminDailyMenu() {
  const [activeMenu, setActiveMenu] = useState<DailyMenuData | null>(null);
  const [allMeals, setAllMeals] = useState<MealOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDayDialog, setOpenDayDialog] = useState(false);
  const [selectedMeals, setSelectedMeals] = useState<Set<string>>(new Set());
  const [maxQtys, setMaxQtys] = useState<Record<string, string>>({});
  const [priceOverrides, setPriceOverrides] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [production, setProduction] = useState<any[]>([]);
  const { toast } = useToast();

  const fetchActiveMenu = useCallback(async () => {
    try {
      const res = await fetch('/api/daily-menu');
      const data = await res.json();
      if (data.isOpen) {
        setActiveMenu(data);
        buildProduction(data.meals);
      } else {
        setActiveMenu(null);
      }
    } catch (err) {
      console.error('Error fetching daily menu:', err);
    }
  }, []);

  const fetchAllMeals = useCallback(async () => {
    try {
      const res = await fetch('/api/meals?active=false');
      const data = await res.json();
      setAllMeals(data);
    } catch (err) {
      console.error('Error fetching all meals:', err);
    }
  }, []);

  const buildProduction = (meals: DailyMenuMeal[]) => {
    const prod: any[] = [];
    for (const dmm of meals) {
      const reqs: { name: string; qty: number; unit: string }[] = [];
      for (const ing of dmm.meal.ingredients || []) {
        reqs.push({
          name: ing.ingredient.nameAr,
          qty: ing.quantity * dmm.currentQty,
          unit: ing.ingredient.unit,
        });
      }
      prod.push({
        mealName: dmm.meal.nameAr,
        quantity: dmm.currentQty,
        requirements: reqs,
      });
    }
    setProduction(prod);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchActiveMenu(), fetchAllMeals()]);
      setLoading(false);
    };
    init();
  }, [fetchActiveMenu, fetchAllMeals]);

  const handleOpenDayDialog = () => {
    setSelectedMeals(new Set());
    setMaxQtys({});
    setPriceOverrides({});
    setOpenDayDialog(true);
  };

  const toggleMealSelection = (mealId: string) => {
    setSelectedMeals((prev) => {
      const next = new Set(prev);
      if (next.has(mealId)) {
        next.delete(mealId);
        const qtys = { ...maxQtys };
        delete qtys[mealId];
        setMaxQtys(qtys);
        const prices = { ...priceOverrides };
        delete prices[mealId];
        setPriceOverrides(prices);
      } else {
        next.add(mealId);
        setMaxQtys((prev) => ({ ...prev, [mealId]: '50' }));
      }
      return next;
    });
  };

  const handleSaveDay = async () => {
    if (selectedMeals.size === 0) return;
    setSaving(true);
    try {
      const mealIds = Array.from(selectedMeals);
      const qtys: Record<string, number> = {};
      const prices: Record<string, number | null> = {};
      for (const id of mealIds) {
        qtys[id] = parseInt(maxQtys[id] || '50') || 50;
        const override = priceOverrides[id];
        prices[id] = override ? parseFloat(override) : null;
      }
      const res = await fetch('/api/daily-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealIds, maxQtys: qtys, priceOverrides: prices }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error || 'فشل في فتح اليوم', variant: 'destructive' });
      } else {
        toast({ title: 'تم بنجاح', description: 'تم فتح يوم جديد ونشر المنيو' });
        setOpenDayDialog(false);
        fetchActiveMenu();
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ غير متوقع', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseDay = async () => {
    if (!activeMenu) return;
    try {
      await fetch(`/api/daily-menu`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeMenu.id, isOpen: false, status: 'closed' }),
      });
      toast({ title: 'تم بنجاح', description: 'تم إغلاق اليوم' });
      setActiveMenu(null);
      setProduction([]);
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في إغلاق اليوم', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Section 1: Active Daily Menu */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2 px-4 pt-4">
          <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-emerald-600" />
            المنيو النشط
          </CardTitle>
          {activeMenu && (
            <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={handleCloseDay}>
              <X className="w-3.5 h-3.5 ml-1" />
              إغلاق اليوم
            </Button>
          )}
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {activeMenu ? (
            <div>
              <p className="text-xs text-gray-500 mb-3">تاريخ: {activeMenu.date}</p>
              <ScrollArea className="max-h-80">
                <div className="space-y-3">
                  {activeMenu.meals.map((dmm) => {
                    const remaining = (dmm.maxQty || 50) - (dmm.currentQty || 0);
                    const pct = ((dmm.currentQty || 0) / (dmm.maxQty || 50)) * 100;
                    return (
                      <div key={dmm.id} className="flex items-center gap-4 p-3 rounded-lg bg-gray-50">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-gray-800 truncate">{dmm.meal.nameAr}</span>
                            <Badge variant="secondary" className="text-[10px] shrink-0">
                              {dmm.meal.category?.nameAr || ''}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>السعر: {dmm.priceOverride ?? dmm.meal.basePrice} ر.س</span>
                            <span>•</span>
                            <span>{dmm.currentQty}/{dmm.maxQty}</span>
                            <span>•</span>
                            <span className={remaining <= 5 ? 'text-red-500 font-bold' : ''}>
                              متبقي: {remaining}
                            </span>
                          </div>
                        </div>
                        <div className="w-24 shrink-0">
                          <Progress value={pct} className="h-2" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          ) : (
            <div className="text-center py-8">
              <CalendarPlus className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 mb-1">لا يوجد منيو مفتوح لليوم</p>
              <p className="text-sm text-gray-400">افتح يوماً جديداً لنشر المنيو</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 2: Open New Day */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2 px-4 pt-4">
          <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-emerald-600" />
            فتح يوم جديد
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {activeMenu ? (
            <p className="text-sm text-gray-500 text-center py-4">يوجد منيو مفتوح بالفعل. أغلق اليوم الحالي أولاً.</p>
          ) : (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleOpenDayDialog}>
              <CalendarPlus className="w-4 h-4 ml-2" />
              فتح يوم جديد
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Section 3: Production List */}
      {activeMenu && production.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-emerald-600" />
              قائمة الإنتاج للمطبخ
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-right text-xs font-bold text-gray-600 pb-2">الوجبة</th>
                    <th className="text-center text-xs font-bold text-gray-600 pb-2">الكمية المطلوبة</th>
                    <th className="text-right text-xs font-bold text-gray-600 pb-2">المكونات المطلوبة</th>
                  </tr>
                </thead>
                <tbody>
                  {production.map((item, idx) => (
                    <tr key={idx} className="border-b border-gray-50 last:border-0">
                      <td className="py-2 font-medium text-gray-800">{item.mealName}</td>
                      <td className="py-2 text-center">
                        <Badge className="bg-emerald-100 text-emerald-700 text-xs">{item.quantity}</Badge>
                      </td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-1">
                          {item.requirements.map((r: any, ridx: number) => (
                            <Badge key={ridx} variant="secondary" className="text-[10px]">
                              {r.name}: {r.qty.toFixed(1)} {r.unit}
                            </Badge>
                          ))}
                          {item.requirements.length === 0 && <span className="text-xs text-gray-400">لا توجد مكونات</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Open Day Dialog */}
      <Dialog open={openDayDialog} onOpenChange={setOpenDayDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden" dir="rtl">
          <DialogHeader>
            <DialogTitle>فتح يوم جديد</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pl-1">
            <div className="space-y-2 pb-4">
              <p className="text-sm text-gray-500 mb-3">
                اختر الوجبات المتاحة لليوم وحدد الكمية القصوى والسعر
              </p>
              {allMeals.length === 0 ? (
                <p className="text-center text-gray-400 py-8">لا توجد وجبات. أضف وجبات أولاً من إدارة المنيو.</p>
              ) : (
                allMeals.map((meal) => {
                  const isSelected = selectedMeals.has(meal.id);
                  return (
                    <div
                      key={meal.id}
                      className={`p-3 rounded-lg border transition-colors ${
                        isSelected ? 'border-emerald-300 bg-emerald-50' : 'border-gray-100 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleMealSelection(meal.id)}
                          className="mt-0.5 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-800">{meal.nameAr}</span>
                            <span className="text-sm font-bold text-emerald-600">{meal.basePrice} ر.س</span>
                          </div>
                          {meal.category && (
                            <Badge variant="secondary" className="text-[10px] mb-2">
                              {meal.category.nameAr}
                            </Badge>
                          )}
                          {isSelected && (
                            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-emerald-200">
                              <div className="flex items-center gap-2">
                                <Label className="text-xs whitespace-nowrap">الحد الأقصى:</Label>
                                <Input
                                  type="number"
                                  value={maxQtys[meal.id] || '50'}
                                  onChange={(e) => setMaxQtys((prev) => ({ ...prev, [meal.id]: e.target.value }))}
                                  className="w-20 h-8 text-xs"
                                  min="1"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <Label className="text-xs whitespace-nowrap">سعر خاص:</Label>
                                <Input
                                  type="number"
                                  value={priceOverrides[meal.id] || ''}
                                  onChange={(e) => setPriceOverrides((prev) => ({ ...prev, [meal.id]: e.target.value }))}
                                  className="w-20 h-8 text-xs"
                                  placeholder="اختياري"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDayDialog(false)}>
              إلغاء
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSaveDay}
              disabled={saving || selectedMeals.size === 0}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ ونشر'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}