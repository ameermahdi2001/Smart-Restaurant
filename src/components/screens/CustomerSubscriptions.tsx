'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  CreditCard,
  CheckCircle2,
  Loader2,
  Snowflake,
  RefreshCw,
  Crown,
  CalendarDays,
  Zap,
  Target,
} from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  nameAr: string;
  nameEn: string;
  type: string;
  price: number;
  mealsPerDay: number;
  daysCount: number;
  isActive: boolean;
  _count?: { subscriptions: number };
}

interface Subscription {
  id: string;
  status: string;
  proteinLevel: string;
  dietaryGoal: string | null;
  startDate: string;
  endDate: string;
  totalMeals: number;
  usedMeals: number;
  remainingMeals: number;
  discountPercent: number;
  plan: { id: string; nameAr: string; nameEn: string; type: string; mealsPerDay: number; daysCount: number };
  user: { id: string; name: string; phone: string };
}

const DIETARY_GOALS = [
  { value: 'weight_loss', label: 'خسارة وزن', icon: '🔥' },
  { value: 'muscle_gain', label: 'زيادة عضلات', icon: '💪' },
  { value: 'high_protein', label: 'High Protein', icon: '🥩' },
  { value: 'low_carb', label: 'Low Carb', icon: '🥑' },
  { value: 'keto', label: 'Keto', icon: '🧈' },
  { value: 'maintain', label: 'ثبات الوزن', icon: '⚖️' },
];

const PROTEIN_LEVELS = [
  { value: '150', label: '150 جرام' },
  { value: '200', label: '200 جرام' },
  { value: '300', label: '300 جرام' },
];

export default function CustomerSubscriptions() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);

  // New subscription form
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedProtein, setSelectedProtein] = useState('150');
  const [selectedGoal, setSelectedGoal] = useState('weight_loss');
  const [showSubscribeForm, setShowSubscribeForm] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [plansRes, subsRes] = await Promise.all([
        fetch('/api/subscriptions/plans'),
        fetch('/api/subscriptions?userId=cust_demo_001'),
      ]);
      const plansData = await plansRes.json();
      const subsData = await subsRes.json();
      setPlans(Array.isArray(plansData) ? plansData : []);
      setSubscriptions(subsData.subscriptions || []);
    } catch {
      // Data will remain empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubscribe = async () => {
    if (!selectedPlanId) {
      toast({ title: 'خطأ', description: 'يرجى اختيار خطة', variant: 'destructive' });
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'cust_demo_001',
          planId: selectedPlanId,
          proteinLevel: selectedProtein,
          dietaryGoal: selectedGoal,
          startDate: new Date().toISOString().split('T')[0],
        }),
      });
      if (res.ok) {
        toast({ title: 'تم الاشتراك بنجاح! ✅' });
        setShowSubscribeForm(false);
        fetchData();
      } else {
        const data = await res.json();
        toast({ title: 'خطأ', description: data.error || 'فشل الاشتراك', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ', variant: 'destructive' });
    } finally {
      setSubscribing(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const activeSubs = subscriptions.filter((s) => s.status === 'active');

  return (
    <div className="p-4 space-y-6">
      {/* Active Subscriptions */}
      <div>
        <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
          <Crown className="w-5 h-5 text-emerald-600" />
          اشتراكاتي النشطة
        </h3>

        {activeSubs.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <CreditCard className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500">لا توجد اشتراكات نشطة</p>
              <p className="text-sm text-gray-400 mt-1">اشترك الآن للاستفادة من خصومات الوجبات</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeSubs.map((sub) => {
              const progressPct = sub.totalMeals > 0 ? (sub.usedMeals / sub.totalMeals) * 100 : 0;
              return (
                <Card key={sub.id} className="border-emerald-100">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{sub.plan.nameAr}</CardTitle>
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                        {sub.plan.type === 'weekly' ? 'أسبوعي' : 'شهري'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>الوجبات المستخدمة</span>
                        <span>{sub.usedMeals} / {sub.totalMeals}</span>
                      </div>
                      <Progress value={progressPct} className="h-2" />
                      <p className="text-xs text-emerald-600 mt-1 font-medium">
                        متبقي {sub.remainingMeals} وجبة
                      </p>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Zap className="w-3.5 h-3.5 text-orange-500" />
                        <span>بروتين: {sub.proteinLevel}غ</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Target className="w-3.5 h-3.5 text-blue-500" />
                        <span>{DIETARY_GOALS.find((g) => g.value === sub.dietaryGoal)?.label || sub.dietaryGoal}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <CalendarDays className="w-3.5 h-3.5" />
                        <span>من: {new Date(sub.startDate).toLocaleDateString('ar-SA')}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <CalendarDays className="w-3.5 h-3.5" />
                        <span>إلى: {new Date(sub.endDate).toLocaleDateString('ar-SA')}</span>
                      </div>
                    </div>

                    {/* Discount */}
                    <div className="bg-emerald-50 rounded-lg p-2 text-center">
                      <span className="text-sm text-emerald-700 font-medium">خصم {sub.discountPercent}% على جميع الوجبات</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <RefreshCw className="w-3.5 h-3.5 ml-1" />
                        تجديد
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Snowflake className="w-3.5 h-3.5 ml-1" />
                        تجميد
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Separator />

      {/* Subscribe Now Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            اشترك الآن
          </h3>
          {!showSubscribeForm && (
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setShowSubscribeForm(true)}
            >
              اشترك الآن
            </Button>
          )}
        </div>

        {!showSubscribeForm ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <Card key={plan.id} className="relative overflow-hidden">
                {plan._count?.subscriptions && plan._count.subscriptions > 10 && (
                  <div className="absolute top-0 left-0 bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-br-lg">
                    الأكثر شعبية
                  </div>
                )}
                <CardContent className="p-4 text-center">
                  <h4 className="font-bold text-gray-800 mb-1">{plan.nameAr}</h4>
                  <Badge variant="outline" className="mb-3">
                    {plan.type === 'weekly' ? 'أسبوعي' : 'شهري'}
                  </Badge>
                  <div className="text-3xl font-bold text-emerald-600 mb-1">{plan.price} <span className="text-sm font-normal text-gray-500">ر.س</span></div>
                  <div className="text-sm text-gray-500 mb-3">
                    {plan.mealsPerDay} وجبة/يوم × {plan.daysCount} يوم = {plan.mealsPerDay * plan.daysCount} وجبة
                  </div>
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      setShowSubscribeForm(true);
                    }}
                  >
                    اختيار هذه الخطة
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-5 space-y-5">
              {/* Plan Selection */}
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">اختر الخطة</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {plans.map((plan) => (
                    <button
                      key={plan.id}
                      className={`p-3 rounded-xl border-2 text-center transition-colors ${
                        selectedPlanId === plan.id
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedPlanId(plan.id)}
                    >
                      <p className="font-bold text-sm">{plan.nameAr}</p>
                      <p className="text-emerald-600 font-bold mt-1">{plan.price} ر.س</p>
                      <p className="text-xs text-gray-500">{plan.mealsPerDay} وجبة × {plan.daysCount} يوم</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Protein Level */}
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">مستوى البروتين</h4>
                <div className="flex gap-3">
                  {PROTEIN_LEVELS.map((level) => (
                    <Button
                      key={level.value}
                      variant={selectedProtein === level.value ? 'default' : 'outline'}
                      className={selectedProtein === level.value ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                      onClick={() => setSelectedProtein(level.value)}
                    >
                      {level.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Dietary Goal */}
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">الهدف الغذائي</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DIETARY_GOALS.map((goal) => (
                    <Button
                      key={goal.value}
                      variant={selectedGoal === goal.value ? 'default' : 'outline'}
                      className={`justify-start ${selectedGoal === goal.value ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
                      onClick={() => setSelectedGoal(goal.value)}
                    >
                      <span className="ml-1.5">{goal.icon}</span>
                      {goal.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Summary */}
              {selectedPlan && (
                <div className="bg-emerald-50 rounded-xl p-4">
                  <h4 className="font-bold text-sm mb-3">ملخص الاشتراك</h4>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">الخطة</span>
                      <span className="font-medium">{selectedPlan.nameAr}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">نوع الخطة</span>
                      <span className="font-medium">{selectedPlan.type === 'weekly' ? 'أسبوعي' : 'شهري'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الوجبات</span>
                      <span className="font-medium">{selectedPlan.mealsPerDay} وجبة/يوم</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">إجمالي الوجبات</span>
                      <span className="font-medium">{selectedPlan.mealsPerDay * selectedPlan.daysCount} وجبة</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">مستوى البروتين</span>
                      <span className="font-medium">{selectedProtein}غ</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>الإجمالي</span>
                      <span className="text-emerald-700">{selectedPlan.price} ر.س</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowSubscribeForm(false)}
                >
                  إلغاء
                </Button>
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  onClick={handleSubscribe}
                  disabled={subscribing || !selectedPlanId}
                >
                  {subscribing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 ml-2" />
                      اشتراك
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}