'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Plus, Pencil, Trash2, UtensilsCrossed } from 'lucide-react';

interface Meal {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  image: string | null;
  basePrice: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  prepTime: number;
  isActive: boolean;
  avgRating: number;
  category: { id: string; nameAr: string; nameEn: string } | null;
  reviews: { rating: number }[];
}

interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
}

const emptyForm = {
  nameAr: '',
  nameEn: '',
  descriptionAr: '',
  descriptionEn: '',
  categoryId: '',
  basePrice: '',
  prepTime: '15',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  isActive: true,
};

export default function AdminMenu() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  const fetchMeals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/meals?active=false');
      const data = await res.json();
      setMeals(data);
      const cats = Array.from(
        new Map(
          data
            .filter((m: Meal) => m.category)
            .map((m: Meal) => [m.category!.id, m.category!])
        ).values()
      );
      setCategories(cats);

      const allRes = await fetch('/api/meals?active=false');
      const allData = await allRes.json();
      const allCats = Array.from(
        new Map(
          allData
            .filter((m: Meal) => m.category)
            .map((m: Meal) => [m.category!.id, m.category!])
        ).values()
      );
      setAllCategories(allCats);
    } catch (err) {
      console.error('Error fetching meals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const filteredMeals = useMemo(() => {
    let result = meals;
    if (categoryFilter !== 'all') {
      result = result.filter((m) => m.category?.id === categoryFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (m) =>
          m.nameAr.toLowerCase().includes(q) ||
          m.nameEn.toLowerCase().includes(q)
      );
    }
    return result;
  }, [meals, categoryFilter, search]);

  const openCreateDialog = () => {
    setEditingMeal(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (meal: Meal) => {
    setEditingMeal(meal);
    setForm({
      nameAr: meal.nameAr,
      nameEn: meal.nameEn,
      descriptionAr: meal.descriptionAr || '',
      descriptionEn: meal.descriptionEn || '',
      categoryId: meal.category?.id || '',
      basePrice: String(meal.basePrice),
      prepTime: String(meal.prepTime),
      calories: String(meal.calories),
      protein: String(meal.protein),
      carbs: String(meal.carbs),
      fats: String(meal.fats),
      fiber: String(meal.fiber),
      isActive: meal.isActive,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.nameAr || !form.nameEn || !form.basePrice) return;
    setSaving(true);
    try {
      if (editingMeal) {
        await fetch(`/api/meals/${editingMeal.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            basePrice: parseFloat(form.basePrice),
            prepTime: parseInt(form.prepTime) || 15,
            calories: parseFloat(form.calories) || 0,
            protein: parseFloat(form.protein) || 0,
            carbs: parseFloat(form.carbs) || 0,
            fats: parseFloat(form.fats) || 0,
            fiber: parseFloat(form.fiber) || 0,
            categoryId: form.categoryId || null,
          }),
        });
      } else {
        await fetch('/api/meals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            basePrice: parseFloat(form.basePrice),
            prepTime: parseInt(form.prepTime) || 15,
            calories: parseFloat(form.calories) || 0,
            protein: parseFloat(form.protein) || 0,
            carbs: parseFloat(form.carbs) || 0,
            fats: parseFloat(form.fats) || 0,
            fiber: parseFloat(form.fiber) || 0,
            categoryId: form.categoryId || null,
          }),
        });
      }
      setDialogOpen(false);
      fetchMeals();
    } catch (err) {
      console.error('Error saving meal:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (meal: Meal) => {
    try {
      await fetch(`/api/meals/${meal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !meal.isActive }),
      });
      fetchMeals();
    } catch (err) {
      console.error('Error toggling meal:', err);
    }
  };

  const handleDelete = async (mealId: string) => {
    try {
      await fetch(`/api/meals/${mealId}`, { method: 'DELETE' });
      fetchMeals();
    } catch (err) {
      console.error('Error deleting meal:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex gap-3">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-3 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="ابحث في الوجبات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="الفئة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الفئات</SelectItem>
              {allCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.nameAr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto" onClick={openCreateDialog}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة وجبة
        </Button>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-260px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600">الصورة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الاسم</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">الفئة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">السعر</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">السعرات</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">البروتين</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 text-center">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMeals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-gray-400">
                    <UtensilsCrossed className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا توجد وجبات</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredMeals.map((meal) => (
                  <TableRow key={meal.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-lg">
                        🍽️
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm text-gray-800">{meal.nameAr}</p>
                        <p className="text-xs text-gray-400">{meal.nameEn}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary" className="text-xs">
                        {meal.category?.nameAr || '—'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-sm text-emerald-600">{meal.basePrice} ر.س</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600">{Math.round(meal.calories)} سعرة</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600">{Math.round(meal.protein)}غ</span>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={meal.isActive}
                        onCheckedChange={() => handleToggleActive(meal)}
                        className="data-[state=checked]:bg-emerald-600"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 justify-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(meal)}>
                          <Pencil className="w-3.5 h-3.5 text-blue-600" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent dir="rtl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>حذف الوجبة</AlertDialogTitle>
                              <AlertDialogDescription>
                                هل أنت متأكد من حذف &quot;{meal.nameAr}&quot;؟ لا يمكن التراجع عن هذا الإجراء.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>إلغاء</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-red-600 hover:bg-red-700"
                                onClick={() => handleDelete(meal.id)}
                              >
                                حذف
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editingMeal ? 'تعديل وجبة' : 'إضافة وجبة جديدة'}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pl-1">
            <div className="space-y-4 pb-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الاسم (عربي) *</Label>
                  <Input
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    placeholder="صدر دجاج مشوي"
                  />
                </div>
                <div className="space-y-2">
                  <Label>الاسم (إنجليزي) *</Label>
                  <Input
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    placeholder="Grilled Chicken Breast"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الوصف (عربي)</Label>
                  <Textarea
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    placeholder="وصف الوجبة..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>الوصف (إنجليزي)</Label>
                  <Textarea
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    placeholder="Meal description..."
                    rows={2}
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الفئة</Label>
                  <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفئة" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>وقت التحضير (دقيقة)</Label>
                  <Input
                    type="number"
                    value={form.prepTime}
                    onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>السعر الأساسي (ر.س) *</Label>
                  <Input
                    type="number"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                    className="data-[state=checked]:bg-emerald-600"
                  />
                  <Label>نشط</Label>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-bold text-gray-700 mb-3">المعلومات الغذائية</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs">السعرات (cal)</Label>
                    <Input
                      type="number"
                      value={form.calories}
                      onChange={(e) => setForm({ ...form, calories: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">البروتين (غ)</Label>
                    <Input
                      type="number"
                      value={form.protein}
                      onChange={(e) => setForm({ ...form, protein: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">الكربوهيدرات (غ)</Label>
                    <Input
                      type="number"
                      value={form.carbs}
                      onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">الدهون (غ)</Label>
                    <Input
                      type="number"
                      value={form.fats}
                      onChange={(e) => setForm({ ...form, fats: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">الألياف (غ)</Label>
                    <Input
                      type="number"
                      value={form.fiber}
                      onChange={(e) => setForm({ ...form, fiber: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              إلغاء
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSave}
              disabled={saving || !form.nameAr || !form.nameEn || !form.basePrice}
            >
              {saving ? 'جاري الحفظ...' : editingMeal ? 'حفظ التعديلات' : 'إضافة الوجبة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}