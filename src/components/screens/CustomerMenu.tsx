'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { MealData } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Plus,
  Minus,
  Star,
  Clock,
  ShoppingCart,
  Flame,
  UtensilsCrossed,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const FOOD_EMOJIS: Record<string, string> = {
  'دجاج': '🍗',
  'لحم': '🥩',
  'سلمون': '🐟',
  'تونة': '🐟',
  'بيض': '🥚',
  'رز': '🍚',
  'بطاطا': '🥔',
  'كينوا': '🌾',
  'باستا': '🍝',
  'خبز': '🍞',
  'سلطة': '🥗',
  'سندويش': '🥪',
  'برجر': '🍔',
  'شوربة': '🍲',
  'سموثي': '🥤',
  'كعك': '🧁',
  'فواكه': '🍎',
  'خضار': '🥦',
};

function getEmoji(name: string): string {
  for (const [key, emoji] of Object.entries(FOOD_EMOJIS)) {
    if (name.includes(key)) return emoji;
  }
  return '🍽️';
}

function getRemainingBadge(remaining: number) {
  if (remaining <= 0) return <Badge variant="destructive">نفذت الكمية</Badge>;
  if (remaining < 5) return <Badge className="bg-red-100 text-red-700 border-red-200">متبقي {remaining}</Badge>;
  if (remaining < 15) return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">متبقي {remaining}</Badge>;
  return <Badge className="bg-green-100 text-green-700 border-green-200">متبقي {remaining}</Badge>;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      ))}
      <span className="text-xs text-gray-500 mr-1">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function CustomerMenu() {
  const { addToCart, setCurrentScreen, cart } = useAppStore();
  const [meals, setMeals] = useState<MealData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dialogMeal, setDialogMeal] = useState<MealData | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');
  const [categoryScrollRef, setCategoryScrollRef] = useState<HTMLDivElement | null>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const fetchMenu = useCallback(async () => {
    try {
      setLoading(true);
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
    } catch {
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(meals.map((m) => m.category?.nameAr).filter(Boolean)));
    return cats as string[];
  }, [meals]);

  const filteredMeals = useMemo(() => {
    let result = meals;
    if (selectedCategory !== 'all') {
      result = result.filter((m) => m.category?.nameAr === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (m) =>
          m.nameAr.toLowerCase().includes(q) ||
          m.nameEn.toLowerCase().includes(q) ||
          m.descriptionAr.toLowerCase().includes(q)
      );
    }
    return result;
  }, [meals, selectedCategory, search]);

  const handleOpenDialog = (meal: MealData) => {
    setDialogMeal(meal);
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialNotes('');
  };

  const handleCloseDialog = () => {
    setDialogMeal(null);
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialNotes('');
  };

  const getCalculatedNutrition = () => {
    if (!dialogMeal) return { calories: 0, protein: 0, carbs: 0, fats: 0, price: 0 };
    let cal = dialogMeal.calories;
    let prot = dialogMeal.protein;
    let carb = dialogMeal.carbs;
    let fat = dialogMeal.fats;
    let price = dialogMeal.basePrice;
    for (const optId of selectedOptions) {
      const opt = dialogMeal.mealOptions.find((o) => o.id === optId);
      if (opt) {
        cal += opt.calChange;
        prot += opt.protChange;
        carb += opt.carbChange;
        fat += opt.fatChange;
        price += opt.priceChange;
      }
    }
    return { calories: cal, protein: prot, carbs: carb, fats: fat, price };
  };

  const handleAddToCart = () => {
    if (!dialogMeal) return;
    const nutrition = getCalculatedNutrition();
    const options = dialogMeal.mealOptions.filter((o) => selectedOptions.includes(o.id));

    addToCart({
      id: `cart-${dialogMeal.id}-${Date.now()}`,
      mealId: dialogMeal.id,
      mealName: dialogMeal.nameAr,
      nameAr: dialogMeal.nameAr,
      price: nutrition.price,
      quantity,
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fats: nutrition.fats,
      customizations: options,
      dailyMenuMealId: dialogMeal._dailyMenuMealId,
    });
    handleCloseDialog();
  };

  const scrollCategories = (dir: 'left' | 'right') => {
    if (categoryScrollRef) {
      const amount = dir === 'left' ? 200 : -200;
      categoryScrollRef.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-10 w-full" />
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full shrink-0" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (meals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
          <UtensilsCrossed className="w-10 h-10 text-emerald-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">المنيو غير متاح حالياً</h3>
        <p className="text-gray-500 max-w-sm">لم يتم فتح منيو اليوم بعد. يرجى المحاولة لاحقاً أو التواصل معنا.</p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="ابحث في المنيو..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pr-10 pl-4 h-11"
        />
      </div>

      {/* Category Tabs */}
      <div className="relative mb-4">
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-sm rounded-full h-7 w-7"
          onClick={() => scrollCategories('left')}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-sm rounded-full h-7 w-7"
          onClick={() => scrollCategories('right')}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
        <div
          ref={setCategoryScrollRef}
          className="flex gap-2 overflow-x-auto no-scrollbar px-6 py-1"
        >
          <Button
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            size="sm"
            className={`rounded-full shrink-0 ${selectedCategory === 'all' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            الكل
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              className={`rounded-full shrink-0 ${selectedCategory === cat ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Meals Grid */}
      {filteredMeals.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Search className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p>لا توجد وجبات تطابق البحث</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMeals.map((meal) => (
            <Card key={meal.id} className="overflow-hidden border-gray-100 hover:shadow-lg transition-shadow group">
              {/* Image placeholder */}
              <div className="relative h-36 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                <span className="text-5xl">{getEmoji(meal.nameAr)}</span>
                {meal._remaining !== undefined && meal._remaining <= 5 && meal._remaining > 0 && (
                  <div className="absolute top-2 left-2">
                    {getRemainingBadge(meal._remaining!)}
                  </div>
                )}
                {meal._remaining !== undefined && meal._remaining <= 0 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">نفذت الكمية</span>
                  </div>
                )}
              </div>
              <CardContent className="p-3">
                <h3 className="font-bold text-sm text-gray-800 mb-1 line-clamp-1">{meal.nameAr}</h3>
                <p className="text-xs text-gray-500 mb-2 line-clamp-1">{meal.descriptionAr}</p>

                {/* Price */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-emerald-600 font-bold text-sm">{meal.basePrice} ر.س</span>
                  {meal._priceOverride && meal._priceOverride < meal.basePrice && (
                    <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">خصم اشتراك</Badge>
                  )}
                </div>

                {/* Nutrition */}
                <div className="flex items-center gap-1 mb-2 flex-wrap">
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-orange-50 text-orange-600 border-orange-100">
                    <Flame className="w-2.5 h-2.5 ml-0.5" />{Math.round(meal.calories)} سعرة
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-red-50 text-red-600 border-red-100">
                    {Math.round(meal.protein)}غ بروتين
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-blue-50 text-blue-600 border-blue-100">
                    {Math.round(meal.carbs)}غ كارب
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-yellow-50 text-yellow-600 border-yellow-100">
                    {Math.round(meal.fats)}غ دهون
                  </Badge>
                </div>

                {/* Rating & Prep Time */}
                <div className="flex items-center justify-between mb-3">
                  <StarRating rating={meal.avgRating} />
                  <div className="flex items-center gap-1 text-gray-400 text-xs">
                    <Clock className="w-3 h-3" />
                    <span>{meal.prepTime} د</span>
                  </div>
                </div>

                {/* Add to Cart */}
                <Button
                  className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700"
                  disabled={meal._remaining !== undefined && meal._remaining <= 0}
                  onClick={() => handleOpenDialog(meal)}
                >
                  <Plus className="w-3.5 h-3.5 ml-1" />
                  أضف للسلة
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <Button
          className="fixed bottom-6 left-6 h-12 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 z-20"
          onClick={() => setCurrentScreen('customer-cart')}
        >
          <ShoppingCart className="w-5 h-5 ml-2" />
          <span className="text-sm font-bold">{cartCount} عنصر</span>
        </Button>
      )}

      {/* Add to Cart Dialog */}
      <Dialog open={!!dialogMeal} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">{dialogMeal?.nameAr}</DialogTitle>
          </DialogHeader>

          {dialogMeal && (
            <ScrollArea className="max-h-[70vh] pl-1">
              <div className="space-y-4 pb-4">
                {/* Image placeholder */}
                <div className="h-40 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                  <span className="text-6xl">{getEmoji(dialogMeal.nameAr)}</span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm">{dialogMeal.descriptionAr}</p>

                {/* Full Nutrition Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <p className="text-xs text-gray-500">سعرات</p>
                    <p className="font-bold text-orange-600">{Math.round(getCalculatedNutrition().calories)}</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3 text-center">
                    <span className="text-lg">🥩</span>
                    <p className="text-xs text-gray-500 mt-1">بروتين</p>
                    <p className="font-bold text-red-600">{Math.round(getCalculatedNutrition().protein)}غ</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <span className="text-lg">🌾</span>
                    <p className="text-xs text-gray-500 mt-1">كارب</p>
                    <p className="font-bold text-blue-600">{Math.round(getCalculatedNutrition().carbs)}غ</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3 text-center">
                    <span className="text-lg">🥑</span>
                    <p className="text-xs text-gray-500 mt-1">دهون</p>
                    <p className="font-bold text-yellow-600">{Math.round(getCalculatedNutrition().fats)}غ</p>
                  </div>
                </div>

                {/* Customizations */}
                {dialogMeal.mealOptions.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm mb-2">الخيارات المتاحة</h4>
                    <div className="space-y-2">
                      {dialogMeal.mealOptions.map((opt) => (
                        <label
                          key={opt.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <Checkbox
                            checked={selectedOptions.includes(opt.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedOptions((prev) => [...prev, opt.id]);
                              } else {
                                setSelectedOptions((prev) => prev.filter((id) => id !== opt.id));
                              }
                            }}
                          />
                          <div className="flex-1">
                            <span className="text-sm font-medium">{opt.nameAr}</span>
                            {opt.priceChange !== 0 && (
                              <span className="text-xs text-emerald-600 mr-2">
                                {opt.priceChange > 0 ? '+' : ''}{opt.priceChange} ر.س
                              </span>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Notes */}
                <div>
                  <h4 className="font-bold text-sm mb-2">ملاحظات خاصة</h4>
                  <Textarea
                    placeholder="أي طلبات خاصة..."
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    rows={2}
                  />
                </div>

                {/* Quantity */}
                <div>
                  <h4 className="font-bold text-sm mb-2">الكمية</h4>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-9 h-9"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-9 h-9"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Total */}
                <div className="bg-emerald-50 rounded-lg p-4 flex items-center justify-between">
                  <span className="text-gray-600 font-medium">الإجمالي</span>
                  <span className="text-xl font-bold text-emerald-700">
                    {(getCalculatedNutrition().price * quantity).toFixed(2)} ر.س
                  </span>
                </div>

                {/* Confirm Button */}
                <Button
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-sm font-bold"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-4 h-4 ml-2" />
                  أضف للسلة
                </Button>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}