'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Heart,
  Droplets,
  Target,
  TrendingUp,
  Award,
  Shield,
  Flame,
  Zap,
  Save,
  Weight,
  Ruler,
  Calendar,
  Activity,
  Trophy,
  Star,
} from 'lucide-react';

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'خامل', icon: '🛋️' },
  { value: 'light', label: 'خفيف', icon: '🚶' },
  { value: 'moderate', label: 'متوسط', icon: '🏃' },
  { value: 'active', label: 'نشط', icon: '🏋️' },
  { value: 'very_active', label: 'نشط جداً', icon: '⚡' },
];

const DIETARY_GOALS = [
  { value: 'weight_loss', label: 'خسارة وزن', emoji: '🔥' },
  { value: 'muscle_gain', label: 'زيادة عضلات', emoji: '💪' },
  { value: 'high_protein', label: 'High Protein', emoji: '🥩' },
  { value: 'low_carb', label: 'Low Carb', emoji: '🥑' },
  { value: 'keto', label: 'Keto', emoji: '🧈' },
  { value: 'maintain', label: 'ثبات الوزن', emoji: '⚖️' },
];

const ALLERGIES = [
  { value: 'dairy', label: 'لبن', emoji: '🥛' },
  { value: 'eggs', label: 'بيض', emoji: '🥚' },
  { value: 'gluten', label: 'جلوتين', emoji: '🌾' },
  { value: 'peanuts', label: 'فول سوداني', emoji: '🥜' },
  { value: 'seafood', label: 'مأكولات بحرية', emoji: '🦐' },
];

const BADGES = [
  { name: 'بداية رائعة', desc: 'أول أسبوع متابع', emoji: '🌟', unlocked: true },
  { name: 'محترف البروتين', desc: 'وصلت لهدف البروتين 7 أيام', emoji: '💪', unlocked: true },
  { name: 'بطل الكارب', desc: 'حافظت على هدف الكارب 14 يوم', emoji: '🎯', unlocked: false },
  { name: 'نشاط مستمر', desc: '30 يوم متتالي', emoji: '🔥', unlocked: false },
  { name: 'خسارة 5 كيلو', desc: 'أنجزت هدف الخسارة', emoji: '🏆', unlocked: false },
  { name: 'ماستر التغذية', desc: '100 يوم متابعة', emoji: '👑', unlocked: false },
];

// Mock weekly data
const WEEKLY_DATA = [
  { day: 'السبت', calories: 1850, protein: 140, targetCal: 2000 },
  { day: 'الأحد', calories: 2100, protein: 160, targetCal: 2000 },
  { day: 'الاثنين', calories: 1750, protein: 130, targetCal: 2000 },
  { day: 'الثلاثاء', calories: 2200, protein: 170, targetCal: 2000 },
  { day: 'الأربعاء', calories: 1900, protein: 150, targetCal: 2000 },
  { day: 'الخميس', calories: 1600, protein: 120, targetCal: 2000 },
  { day: 'الجمعة', calories: 900, protein: 70, targetCal: 2000 },
];

const TODAYS_MEALS = [
  { name: 'فطور: صدر دجاج مع أرز بني', calories: 450, protein: 35, time: '07:30' },
  { name: 'سناك: سموثي بروتين', calories: 220, protein: 25, time: '10:00' },
  { name: 'غداء: سلمون مع كينوا', calories: 580, protein: 40, time: '13:00' },
];

export default function CustomerNutrition() {
  // Profile
  const [weight, setWeight] = useState('75');
  const [height, setHeight] = useState('175');
  const [age, setAge] = useState('28');
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [dietaryGoal, setDietaryGoal] = useState('weight_loss');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(['dairy']);

  // Smart Calories
  const [maxCalories, setMaxCalories] = useState([2000]);
  const [minProtein, setMinProtein] = useState([150]);
  const [maxCarbs, setMaxCarbs] = useState([250]);
  const [maxFats, setMaxFats] = useState([65]);

  // Water
  const [waterGlasses, setWaterGlasses] = useState(5);

  // Today's intake (mock)
  const todayCalories = 1250;
  const todayProtein = 100;
  const todayCarbs = 130;
  const todayFats = 35;

  const calPct = Math.min(100, (todayCalories / maxCalories[0]) * 100);
  const protPct = Math.min(100, (todayProtein / minProtein[0]) * 100);
  const carbPct = Math.min(100, (todayCarbs / maxCarbs[0]) * 100);
  const fatPct = Math.min(100, (todayFats / maxFats[0]) * 100);

  const healthScore = 78;
  const nutritionScore = 85;

  const toggleAllergy = (value: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : [...prev, value]
    );
  };

  const maxWeeklyCal = Math.max(...WEEKLY_DATA.map((d) => d.targetCal));

  const circumference = 2 * Math.PI * 54;
  const calStrokeDashoffset = circumference - (calPct / 100) * circumference;
  const protStrokeDashoffset = circumference - (protPct / 100) * circumference;

  return (
    <div className="p-4">
      <Tabs defaultValue="dashboard" dir="rtl">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="dashboard">لوحة التتبع</TabsTrigger>
          <TabsTrigger value="profile">الملف الغذائي</TabsTrigger>
          <TabsTrigger value="achievements">الإنجازات</TabsTrigger>
        </TabsList>

        {/* ============ DASHBOARD TAB ============ */}
        <TabsContent value="dashboard" className="space-y-4">
          {/* Scores */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="relative w-24 h-24 mx-auto mb-2">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" stroke="#f0fdf4" strokeWidth="8" fill="none" />
                    <circle
                      cx="60" cy="60" r="54"
                      stroke="#16a34a"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={calStrokeDashoffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Flame className="w-4 h-4 text-orange-500 mb-0.5" />
                    <span className="text-lg font-bold text-gray-800">{todayCalories}</span>
                    <span className="text-[10px] text-gray-500">/ {maxCalories[0]}</span>
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-600">السعرات الحرارية</p>
                <p className="text-xs text-gray-400">متبقي {maxCalories[0] - todayCalories} سعرة</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="relative w-24 h-24 mx-auto mb-2">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" stroke="#fef2f2" strokeWidth="8" fill="none" />
                    <circle
                      cx="60" cy="60" r="54"
                      stroke="#dc2626"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={protStrokeDashoffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Zap className="w-4 h-4 text-red-500 mb-0.5" />
                    <span className="text-lg font-bold text-gray-800">{todayProtein}غ</span>
                    <span className="text-[10px] text-gray-500">/ {minProtein[0]}غ</span>
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-600">البروتين</p>
                <p className="text-xs text-gray-400">متبقي {minProtein[0] - todayProtein}غ</p>
              </CardContent>
            </Card>
          </div>

          {/* Carbs & Fats bars */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-600">الكربوهيدرات</span>
                  <span className="font-medium">{todayCarbs}غ / {maxCarbs[0]}غ</span>
                </div>
                <div className="h-3 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${carbPct}%` }}
                  />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-600">الدهون</span>
                  <span className="font-medium">{todayFats}غ / {maxFats[0]}غ</span>
                </div>
                <div className="h-3 bg-yellow-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-500 rounded-full transition-all"
                    style={{ width: `${fatPct}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Water Tracker */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-500" />
                تتبع شرب الماء
              </h4>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {Array.from({ length: 8 }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setWaterGlasses(i + 1)}
                    className={`w-10 h-12 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                      i < waterGlasses
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <Droplets
                      className={`w-4 h-4 ${i < waterGlasses ? 'text-blue-500' : 'text-gray-300'}`}
                    />
                    <span className="text-[9px] text-gray-500 mt-0.5">{(i + 1) * 250}مل</span>
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                {waterGlasses * 250} مل من 2000 مل ({Math.round((waterGlasses / 8) * 100)}%)
              </p>
            </CardContent>
          </Card>

          {/* Today's Meals */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                وجبات اليوم
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {TODAYS_MEALS.map((meal, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                    <span className="text-sm">🍽️</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{meal.name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-gray-500">
                      <span>{meal.time}</span>
                      <span>•</span>
                      <span>{meal.calories} سعرة</span>
                      <span>•</span>
                      <span>{meal.protein}غ بروتين</span>
                    </div>
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-400 text-center py-1">
                إجمالي اليوم: {TODAYS_MEALS.reduce((s, m) => s + m.calories, 0)} سعرة
              </p>
            </CardContent>
          </Card>

          {/* Weekly Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                السعرات الأسبوعية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-40">
                {WEEKLY_DATA.map((day) => {
                  const heightPct = Math.max(5, (day.calories / maxWeeklyCal) * 100);
                  const isToday = day.day === 'الجمعة';
                  const isOver = day.calories > day.targetCal;
                  return (
                    <div key={day.day} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] text-gray-500">{day.calories}</span>
                      <div className="w-full relative flex justify-center" style={{ height: '120px' }}>
                        <div
                          className={`w-full max-w-[32px] rounded-t-md absolute bottom-0 transition-all ${
                            isOver ? 'bg-red-300' : isToday ? 'bg-emerald-500' : 'bg-emerald-200'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className={`text-[10px] ${isToday ? 'font-bold text-emerald-600' : 'text-gray-500'}`}>
                        {day.day}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-gray-500">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-emerald-500" />
                  <span>اليوم</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-emerald-200" />
                  <span>تحت الهدف</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-red-300" />
                  <span>فوق الهدف</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============ PROFILE TAB ============ */}
        <TabsContent value="profile" className="space-y-4">
          {/* Basic Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">المعلومات الأساسية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block flex items-center gap-1">
                    <Weight className="w-3 h-3" /> الوزن (كجم)
                  </label>
                  <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block flex items-center gap-1">
                    <Ruler className="w-3 h-3" /> الطول (سم)
                  </label>
                  <Input type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> العمر
                  </label>
                  <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activity Level */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">مستوى النشاط</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {ACTIVITY_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      activityLevel === level.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setActivityLevel(level.value)}
                  >
                    <span className="text-2xl block mb-1">{level.icon}</span>
                    <span className="text-xs font-medium">{level.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dietary Goal */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">الهدف الغذائي</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DIETARY_GOALS.map((goal) => (
                  <button
                    key={goal.value}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      dietaryGoal === goal.value
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setDietaryGoal(goal.value)}
                  >
                    <span className="text-xl block">{goal.emoji}</span>
                    <span className="text-xs font-medium mt-1 block">{goal.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Health & Nutrition Scores */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-500 flex items-center justify-center mx-auto mb-2">
                  <span className="text-xl font-bold text-emerald-600">{healthScore}</span>
                </div>
                <p className="font-medium text-sm text-gray-700 flex items-center justify-center gap-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  نقطة الصحة
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center mx-auto mb-2">
                  <span className="text-xl font-bold text-blue-600">{nutritionScore}</span>
                </div>
                <p className="font-medium text-sm text-gray-700 flex items-center justify-center gap-1">
                  <Target className="w-4 h-4 text-blue-500" />
                  نقطة التغذية
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Smart Calories */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                سعرات ذكية - تحكم بالأهداف
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">أقصى سعرات حرارية</span>
                  <span className="font-bold text-orange-600">{maxCalories[0]} سعرة</span>
                </div>
                <Slider
                  value={maxCalories}
                  onValueChange={setMaxCalories}
                  min={1200}
                  max={4000}
                  step={50}
                  className="[&_[role=slider]]:bg-orange-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">أقل بروتين يومي</span>
                  <span className="font-bold text-red-600">{minProtein[0]}غ</span>
                </div>
                <Slider
                  value={minProtein}
                  onValueChange={setMinProtein}
                  min={50}
                  max={300}
                  step={10}
                  className="[&_[role=slider]]:bg-red-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">أقصى كربوهيدرات</span>
                  <span className="font-bold text-blue-600">{maxCarbs[0]}غ</span>
                </div>
                <Slider
                  value={maxCarbs}
                  onValueChange={setMaxCarbs}
                  min={50}
                  max={500}
                  step={10}
                  className="[&_[role=slider]]:bg-blue-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">أقصى دهون</span>
                  <span className="font-bold text-yellow-600">{maxFats[0]}غ</span>
                </div>
                <Slider
                  value={maxFats}
                  onValueChange={setMaxFats}
                  min={20}
                  max={150}
                  step={5}
                  className="[&_[role=slider]]:bg-yellow-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Allergies */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-500" />
                الحساسية والتحسس
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {ALLERGIES.map((allergy) => {
                  const isSelected = selectedAllergies.includes(allergy.value);
                  return (
                    <button
                      key={allergy.value}
                      className={`px-4 py-2 rounded-full border-2 text-sm transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'border-red-300 bg-red-50 text-red-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                      onClick={() => toggleAllergy(allergy.value)}
                    >
                      <span>{allergy.emoji}</span>
                      {allergy.label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Save */}
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
            <Save className="w-4 h-4 ml-2" />
            حفظ التغييرات
          </Button>
        </TabsContent>

        {/* ============ ACHIEVEMENTS TAB ============ */}
        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                الإنجازات والشارات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BADGES.map((badge) => (
                  <div
                    key={badge.name}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      badge.unlocked
                        ? 'border-yellow-300 bg-yellow-50'
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                  >
                    <span className="text-3xl block mb-2">{badge.emoji}</span>
                    <p className="font-bold text-sm">{badge.name}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{badge.desc}</p>
                    {badge.unlocked ? (
                      <Badge className="mt-2 bg-yellow-100 text-yellow-700 border-yellow-200 text-[10px]">
                        <Star className="w-2.5 h-2.5 ml-0.5" />
                        مفتوح
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="mt-2 text-[10px]">
                        <Award className="w-2.5 h-2.5 ml-0.5" />
                        مقفل
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}