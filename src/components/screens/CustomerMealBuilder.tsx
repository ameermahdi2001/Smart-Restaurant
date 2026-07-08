'use client';

import React, { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Flame,
  ShoppingCart,
  Plus,
} from 'lucide-react';

interface BuilderItem {
  id: string;
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  price: number;
}

const PROTEINS: BuilderItem[] = [
  { id: 'p1', name: 'صدر دجاج', emoji: '🍗', calories: 165, protein: 31, carbs: 0, fats: 3.6, price: 12 },
  { id: 'p2', name: 'سلمون', emoji: '🐟', calories: 208, protein: 20, carbs: 0, fats: 13, price: 22 },
  { id: 'p3', name: 'لحم بقري', emoji: '🥩', calories: 250, protein: 26, carbs: 0, fats: 15, price: 18 },
  { id: 'p4', name: 'تونة', emoji: '🐟', calories: 130, protein: 29, carbs: 0, fats: 0.6, price: 14 },
  { id: 'p5', name: 'بروتين نباتي', emoji: '🌱', calories: 120, protein: 25, carbs: 3, fats: 2, price: 15 },
  { id: 'p6', name: 'بيض', emoji: '🥚', calories: 155, protein: 13, carbs: 1.1, fats: 11, price: 8 },
];

const CARBS: BuilderItem[] = [
  { id: 'c1', name: 'رز بني', emoji: '🍚', calories: 216, protein: 5, carbs: 45, fats: 1.8, price: 5 },
  { id: 'c2', name: 'أرز أبيض', emoji: '🍚', calories: 206, protein: 4.3, carbs: 45, fats: 0.4, price: 4 },
  { id: 'c3', name: 'بطاطا حلوة', emoji: '🍠', calories: 103, protein: 2.3, carbs: 24, fats: 0.1, price: 6 },
  { id: 'c4', name: 'كينوا', emoji: '🌾', calories: 222, protein: 8.1, carbs: 39, fats: 3.6, price: 9 },
  { id: 'c5', name: 'باستا', emoji: '🍝', calories: 220, protein: 8, carbs: 43, fats: 1.3, price: 5 },
  { id: 'c6', name: 'خبز أسمر', emoji: '🍞', calories: 247, protein: 13, carbs: 41, fats: 3.4, price: 4 },
];

const VEGGIES: BuilderItem[] = [
  { id: 'v1', name: 'بروكلي', emoji: '🥦', calories: 34, protein: 2.8, carbs: 7, fats: 0.4, price: 3 },
  { id: 'v2', name: 'سبانخ', emoji: '🥬', calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4, price: 3 },
  { id: 'v3', name: 'فلفل', emoji: '🫑', calories: 31, protein: 1, carbs: 6, fats: 0.3, price: 3 },
  { id: 'v4', name: 'زيتون', emoji: '🫒', calories: 115, protein: 0.8, carbs: 6, fats: 10.7, price: 4 },
  { id: 'v5', name: 'طماطم', emoji: '🍅', calories: 18, protein: 0.9, carbs: 3.9, fats: 0.2, price: 2 },
  { id: 'v6', name: 'خيار', emoji: '🥒', calories: 16, protein: 0.7, carbs: 3.6, fats: 0.1, price: 2 },
  { id: 'v7', name: 'ذرة', emoji: '🌽', calories: 96, protein: 3.4, carbs: 21, fats: 1.5, price: 3 },
  { id: 'v8', name: 'فاصوليا', emoji: '🫘', calories: 127, protein: 8.7, carbs: 22, fats: 0.5, price: 3 },
];

const SAUCES: BuilderItem[] = [
  { id: 's1', name: 'صوص مارينارا', emoji: '🍅', calories: 40, protein: 1, carbs: 8, fats: 0.5, price: 2 },
  { id: 's2', name: 'صوص صويا', emoji: '🥫', calories: 53, protein: 8, carbs: 5, fats: 0, price: 2 },
  { id: 's3', name: 'خلبل', emoji: '🌶️', calories: 15, protein: 0.2, carbs: 3, fats: 0.1, price: 2 },
  { id: 's4', name: 'طحينة', emoji: '🫙', calories: 89, protein: 2.6, carbs: 4, fats: 8, price: 3 },
  { id: 's5', name: 'صوص رانش', emoji: '🥛', calories: 73, protein: 0.4, carbs: 4, fats: 7, price: 3 },
];

const EXTRAS: BuilderItem[] = [
  { id: 'e1', name: 'أفوكادو', emoji: '🥑', calories: 160, protein: 2, carbs: 9, fats: 15, price: 7 },
  { id: 'e2', name: 'جبنة', emoji: '🧀', calories: 113, protein: 7, carbs: 0.4, fats: 9, price: 5 },
  { id: 'e3', name: 'بيض مسلوق', emoji: '🥚', calories: 78, protein: 6, carbs: 0.6, fats: 5, price: 4 },
  { id: 'e4', name: 'مكسرات', emoji: '🥜', calories: 173, protein: 5, carbs: 6, fats: 15, price: 6 },
];

const STEPS = [
  { id: 1, title: 'اختر البروتين' },
  { id: 2, title: 'اختر الكارب' },
  { id: 3, title: 'اختر الخضار' },
  { id: 4, title: 'الإضافات والصوص' },
];

export default function CustomerMealBuilder() {
  const { addToCart, setCurrentScreen } = useAppStore();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [selectedProtein, setSelectedProtein] = useState<string | null>(null);
  const [selectedCarb, setSelectedCarb] = useState<string | null>(null);
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>([]);
  const [selectedSauces, setSelectedSauces] = useState<string[]>([]);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const totals = useMemo(() => {
    let cal = 0, prot = 0, carb = 0, fat = 0, price = 0;

    const addItem = (id: string, list: BuilderItem[]) => {
      const item = list.find((i) => i.id === id);
      if (item) {
        cal += item.calories;
        prot += item.protein;
        carb += item.carbs;
        fat += item.fats;
        price += item.price;
      }
    };

    if (selectedProtein) addItem(selectedProtein, PROTEINS);
    if (selectedCarb) addItem(selectedCarb, CARBS);
    selectedVeggies.forEach((id) => addItem(id, VEGGIES));
    selectedSauces.forEach((id) => addItem(id, SAUCES));
    selectedExtras.forEach((id) => addItem(id, EXTRAS));

    // Base price for custom meal
    if (price === 0) price = 25;

    return { calories: cal, protein: prot, carbs: carb, fats: fat, price };
  }, [selectedProtein, selectedCarb, selectedVeggies, selectedSauces, selectedExtras]);

  const toggleVeggie = (id: string) => {
    setSelectedVeggies((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };
  const toggleSauce = (id: string) => {
    setSelectedSauces((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };
  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const canProceed = () => {
    if (step === 1) return !!selectedProtein;
    if (step === 2) return !!selectedCarb;
    return true;
  };

  const handleAddToCart = () => {
    const proteinItem = PROTEINS.find((p) => p.id === selectedProtein);
    const carbItem = CARBS.find((c) => c.id === selectedCarb);
    const veggieNames = selectedVeggies.map((id) => VEGGIES.find((v) => v.id === id)?.name).filter(Boolean);
    const sauceNames = selectedSauces.map((id) => SAUCES.find((s) => s.id === id)?.name).filter(Boolean);
    const extraNames = selectedExtras.map((id) => EXTRAS.find((e) => e.id === id)?.name).filter(Boolean);

    const mealName = `وجبة مخصصة: ${proteinItem?.name || ''} + ${carbItem?.name || ''}`;

    addToCart({
      id: `custom-${Date.now()}`,
      mealId: 'custom',
      mealName,
      nameAr: mealName,
      price: totals.price,
      quantity,
      calories: totals.calories,
      protein: totals.protein,
      carbs: totals.carbs,
      fats: totals.fats,
      customizations: { protein: proteinItem?.name, carb: carbItem?.name, veggies: veggieNames, sauces: sauceNames, extras: extraNames },
    });

    toast({ title: 'تمت إضافة الوجبة المخصصة للسلة ✅' });
    setCurrentScreen('customer-cart');
  };

  const renderProteinStep = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {PROTEINS.map((item) => (
        <button
          key={item.id}
          className={`p-4 rounded-xl border-2 text-center transition-all ${
            selectedProtein === item.id
              ? 'border-emerald-500 bg-emerald-50 shadow-md'
              : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
          }`}
          onClick={() => setSelectedProtein(item.id)}
        >
          <span className="text-3xl block mb-2">{item.emoji}</span>
          <p className="font-bold text-sm mb-1">{item.name}</p>
          <p className="text-emerald-600 font-bold">{item.price} ر.س</p>
          <div className="flex items-center justify-center gap-2 mt-1 text-[10px] text-gray-500">
            <span>{item.calories} سعرة</span>
            <span>{item.protein}غ بروتين</span>
          </div>
        </button>
      ))}
    </div>
  );

  const renderCarbStep = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {CARBS.map((item) => (
        <button
          key={item.id}
          className={`p-4 rounded-xl border-2 text-center transition-all ${
            selectedCarb === item.id
              ? 'border-emerald-500 bg-emerald-50 shadow-md'
              : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
          }`}
          onClick={() => setSelectedCarb(item.id)}
        >
          <span className="text-3xl block mb-2">{item.emoji}</span>
          <p className="font-bold text-sm mb-1">{item.name}</p>
          <p className="text-emerald-600 font-bold">{item.price} ر.س</p>
          <div className="flex items-center justify-center gap-2 mt-1 text-[10px] text-gray-500">
            <span>{item.calories} سعرة</span>
            <span>{item.carbs}غ كارب</span>
          </div>
        </button>
      ))}
    </div>
  );

  const renderVeggieStep = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {VEGGIES.map((item) => {
        const isSelected = selectedVeggies.includes(item.id);
        return (
          <button
            key={item.id}
            className={`p-3 rounded-xl border-2 text-center transition-all relative ${
              isSelected
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => toggleVeggie(item.id)}
          >
            {isSelected && (
              <div className="absolute top-1.5 left-1.5 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
            <span className="text-2xl block mb-1">{item.emoji}</span>
            <p className="font-medium text-sm">{item.name}</p>
            <p className="text-emerald-600 text-xs font-bold">{item.price} ر.س</p>
          </button>
        );
      })}
    </div>
  );

  const renderAddonsStep = () => (
    <div className="space-y-6">
      {/* Sauces */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 mb-2">الصوصات</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {SAUCES.map((item) => {
            const isSelected = selectedSauces.includes(item.id);
            return (
              <button
                key={item.id}
                className={`p-2.5 rounded-lg border-2 text-center transition-all relative ${
                  isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => toggleSauce(item.id)}
              >
                {isSelected && (
                  <div className="absolute top-1 left-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
                <span className="text-xl block">{item.emoji}</span>
                <p className="text-xs font-medium mt-1">{item.name}</p>
                <p className="text-emerald-600 text-[10px] font-bold">+{item.price} ر.س</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Extras */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 mb-2">إضافات</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {EXTRAS.map((item) => {
            const isSelected = selectedExtras.includes(item.id);
            return (
              <button
                key={item.id}
                className={`p-3 rounded-lg border-2 text-center transition-all relative ${
                  isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => toggleExtra(item.id)}
              >
                {isSelected && (
                  <div className="absolute top-1 left-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
                <span className="text-2xl block">{item.emoji}</span>
                <p className="text-sm font-medium mt-1">{item.name}</p>
                <p className="text-emerald-600 text-xs font-bold">+{item.price} ر.س</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 mb-2">الكمية</h4>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="w-9 h-9" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="text-lg font-bold w-8 text-center">{quantity}</span>
          <Button variant="outline" size="icon" className="w-9 h-9" onClick={() => setQuantity((q) => Math.min(10, q + 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1: return renderProteinStep();
      case 2: return renderCarbStep();
      case 3: return renderVeggieStep();
      case 4: return renderAddonsStep();
    }
  };

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Builder Area */}
        <div className="lg:col-span-3 space-y-4">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-2">
            {STEPS.map((s, idx) => (
              <React.Fragment key={s.id}>
                <div className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      step > s.id
                        ? 'bg-emerald-600 text-white'
                        : step === s.id
                        ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-500'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {step > s.id ? <Check className="w-4 h-4" /> : s.id}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:block ${
                      step >= s.id ? 'text-gray-700' : 'text-gray-400'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`h-0.5 w-8 sm:w-12 ${step > s.id ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step Content */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-bold text-lg text-gray-800 mb-4">{STEPS[step - 1].title}</h3>
              {renderStep()}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              <ChevronRight className="w-4 h-4 ml-1" />
              السابق
            </Button>

            {step < 4 ? (
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canProceed()}
              >
                الخطوة التالية
                <ChevronLeft className="w-4 h-4 mr-1" />
              </Button>
            ) : (
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleAddToCart}
                disabled={!selectedProtein || !selectedCarb}
              >
                <Plus className="w-4 h-4 ml-1" />
                أضف للسلة ({(totals.price * quantity).toFixed(0)} ر.س)
              </Button>
            )}
          </div>
        </div>

        {/* Nutrition Summary Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="p-4 space-y-4">
              <h4 className="font-bold text-sm text-gray-700 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                ملخص التغذية
              </h4>

              {/* Calories */}
              <div className="bg-orange-50 rounded-lg p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">السعرات الحرارية</span>
                  <span className="font-bold text-orange-600">{Math.round(totals.calories)}</span>
                </div>
                <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (totals.calories / 800) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Protein */}
              <div className="bg-red-50 rounded-lg p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">البروتين</span>
                  <span className="font-bold text-red-600">{Math.round(totals.protein)}غ</span>
                </div>
                <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (totals.protein / 50) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Carbs */}
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">الكربوهيدرات</span>
                  <span className="font-bold text-blue-600">{Math.round(totals.carbs)}غ</span>
                </div>
                <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (totals.carbs / 60) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Fats */}
              <div className="bg-yellow-50 rounded-lg p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">الدهون</span>
                  <span className="font-bold text-yellow-600">{Math.round(totals.fats)}غ</span>
                </div>
                <div className="h-2 bg-yellow-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (totals.fats / 30) * 100)}%` }}
                  />
                </div>
              </div>

              <Separator />

              {/* Total Price */}
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">السعر الإجمالي</span>
                <span className="text-xl font-bold text-emerald-600">{(totals.price * quantity).toFixed(2)} ر.س</span>
              </div>

              {/* Selections Summary */}
              <div className="space-y-1 text-xs text-gray-500">
                {selectedProtein && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-500" />
                    {PROTEINS.find((p) => p.id === selectedProtein)?.name}
                  </div>
                )}
                {selectedCarb && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-500" />
                    {CARBS.find((c) => c.id === selectedCarb)?.name}
                  </div>
                )}
                {selectedVeggies.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-500" />
                    {selectedVeggies.length} خضار
                  </div>
                )}
                {selectedSauces.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-500" />
                    {selectedSauces.length} صوص
                  </div>
                )}
                {selectedExtras.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-500" />
                    {selectedExtras.length} إضافة
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}