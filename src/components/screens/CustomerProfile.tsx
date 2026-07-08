'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  User, Phone, Mail, Weight, Ruler, Calendar, Target,
  Heart, Award, Loader2, Save, ShieldCheck, Wallet, Star
} from 'lucide-react';
import { useAppStore } from '@/lib/store';

const goalLabels: Record<string, string> = {
  weight_loss: 'خسارة وزن',
  muscle_gain: 'زيادة عضلات',
  maintenance: 'ثبات الوزن',
  high_protein: 'High Protein',
  low_carb: 'Low Carb',
  keto: 'كيتو',
};

const activityLabels: Record<string, string> = {
  sedentary: 'خامل',
  light: 'خفيف',
  moderate: 'متوسط',
  active: 'نشط',
  very_active: 'نشط جداً',
};

const allergyLabels: Record<string, string> = {
  dairy: 'لبن',
  eggs: 'بيض',
  gluten: 'جلوتين',
  peanuts: 'فول سوداني',
  seafood: 'مأكولات بحرية',
};

export default function CustomerProfile() {
  const { setCurrentScreen } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    email: '',
    weight: '',
    height: '',
    age: '',
    activityLevel: '',
    dietaryGoal: '',
    dietarySystem: '',
    targetCalories: '',
    targetProtein: '',
    allergies: '[]',
  });

  const [wallet, setWallet] = useState({ balance: 0, totalCashback: 0, totalRefunds: 0 });
  const [loyalty, setLoyalty] = useState({ points: 0, totalEarned: 0, totalRedeemed: 0 });
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customerRes, walletRes, loyaltyRes, subRes] = await Promise.all([
          fetch('/api/customers?phone=01111111111'),
          fetch('/api/wallet?userId=cust1'),
          fetch('/api/loyalty?userId=cust1'),
          fetch('/api/subscriptions?userId=cust1'),
        ]);

        const customerData = await customerRes.json();
        const customers = customerData.customers || customerData || [];
        if (customers.length > 0) {
          const c = customers[0];
          const p = c.customerProfile || {};
          setProfile({
            name: c.name || '',
            phone: c.phone || '',
            email: c.email || '',
            weight: p.weight?.toString() || '',
            height: p.height?.toString() || '',
            age: p.age?.toString() || '',
            activityLevel: p.activityLevel || '',
            dietaryGoal: p.dietaryGoal || '',
            dietarySystem: p.dietarySystem || '',
            targetCalories: p.targetCalories?.toString() || '',
            targetProtein: p.targetProtein?.toString() || '',
            allergies: p.allergies || '[]',
          });
        }

        const walletData = await walletRes.json();
        if (walletData) setWallet(walletData);

        if (loyaltyRes.ok) {
          const loyaltyData = await loyaltyRes.json();
          if (loyaltyData) setLoyalty(loyaltyData);
        }

        const subData = await subRes.json();
        setSubscriptions(subData.subscriptions || subData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/customers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'cust1',
          profile: {
            weight: parseFloat(profile.weight) || null,
            height: parseFloat(profile.height) || null,
            age: parseInt(profile.age) || null,
            activityLevel: profile.activityLevel,
            dietaryGoal: profile.dietaryGoal,
            dietarySystem: profile.dietarySystem,
            targetCalories: parseFloat(profile.targetCalories) || null,
            targetProtein: parseFloat(profile.targetProtein) || null,
          },
        }),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const toggleAllergy = (key: string) => {
    try {
      const current: string[] = JSON.parse(profile.allergies || '[]');
      const next = current.includes(key)
        ? current.filter((a) => a !== key)
        : [...current, key];
      setProfile({ ...profile, allergies: JSON.stringify(next) });
    } catch {
      setProfile({ ...profile, allergies: JSON.stringify([key]) });
    }
  };

  const parsedAllergies: string[] = (() => {
    try { return JSON.parse(profile.allergies || '[]'); }
    catch { return []; }
  })();

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const bmi = profile.weight && profile.height
    ? (parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2)).toFixed(1)
    : null;

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <Tabs defaultValue="profile" dir="rtl">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="profile">البيانات</TabsTrigger>
          <TabsTrigger value="nutrition">التغذية</TabsTrigger>
          <TabsTrigger value="wallet">المحفظة</TabsTrigger>
          <TabsTrigger value="badges">الإنجازات</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-600" />
                البيانات الشخصية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>الاسم</Label>
                  <Input value={profile.name} className="mt-1" readOnly />
                </div>
                <div>
                  <Label className="flex items-center gap-1"><Phone className="w-3 h-3" />الهاتف</Label>
                  <Input value={profile.phone} className="mt-1" readOnly />
                </div>
                <div>
                  <Label className="flex items-center gap-1"><Mail className="w-3 h-3" />البريد</Label>
                  <Input value={profile.email} className="mt-1" readOnly />
                </div>
                <div>
                  <Label className="flex items-center gap-1"><Calendar className="w-3 h-3" />العمر</Label>
                  <Input
                    type="number"
                    value={profile.age}
                    onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                    className="mt-1"
                    placeholder="سنة"
                  />
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <Label className="flex items-center gap-1"><Weight className="w-3 h-3" />الوزن (كجم)</Label>
                  <Input
                    type="number"
                    value={profile.weight}
                    onChange={(e) => setProfile({ ...profile, weight: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="flex items-center gap-1"><Ruler className="w-3 h-3" />الطول (سم)</Label>
                  <Input
                    type="number"
                    value={profile.height}
                    onChange={(e) => setProfile({ ...profile, height: e.target.value })}
                    className="mt-1"
                  />
                </div>
                {bmi && (
                  <div className="flex items-end">
                    <div className="bg-emerald-50 rounded-lg p-3 w-full text-center">
                      <p className="text-xs text-gray-500">مؤشر الكتلة</p>
                      <p className="text-2xl font-bold text-emerald-600">{bmi}</p>
                    </div>
                  </div>
                )}
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
                <Save className="w-4 h-4 ml-2" />
                حفظ البيانات
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nutrition">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600" />
                الأهداف الغذائية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>مستوى النشاط</Label>
                <Select value={profile.activityLevel} onValueChange={(v) => setProfile({ ...profile, activityLevel: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="اختر مستوى النشاط" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(activityLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>الهدف الغذائي</Label>
                <Select value={profile.dietaryGoal} onValueChange={(v) => setProfile({ ...profile, dietaryGoal: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="اختر الهدف" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(goalLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>السعرات المستهدفة (كال)</Label>
                  <Input
                    type="number"
                    value={profile.targetCalories}
                    onChange={(e) => setProfile({ ...profile, targetCalories: e.target.value })}
                    className="mt-1"
                    placeholder="2000"
                  />
                </div>
                <div>
                  <Label>البروتين المستهدف (جم)</Label>
                  <Input
                    type="number"
                    value={profile.targetProtein}
                    onChange={(e) => setProfile({ ...profile, targetProtein: e.target.value })}
                    className="mt-1"
                    placeholder="150"
                  />
                </div>
              </div>

              <Separator />
              <div>
                <Label className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-red-500" />الحساسية الغذائية</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {Object.entries(allergyLabels).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => toggleAllergy(key)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        parsedAllergies.includes(key)
                          ? 'bg-red-100 border-red-300 text-red-700'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
                <Save className="w-4 h-4 ml-2" />
                حفظ الأهداف
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wallet">
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Wallet className="w-5 h-5" />
                  <span className="text-emerald-100">رصيد المحفظة</span>
                </div>
                <p className="text-4xl font-bold mb-4">{wallet.balance.toFixed(2)} ر.س</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-white/10 rounded-lg p-3">
                    <p className="text-emerald-200">إجمالي الكاشباك</p>
                    <p className="text-lg font-bold">{wallet.totalCashback.toFixed(2)} ر.س</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-3">
                    <p className="text-emerald-200">إجمالي المسترجعات</p>
                    <p className="text-lg font-bold">{wallet.totalRefunds.toFixed(2)} ر.س</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  نقاط الولاء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-emerald-600">{loyalty.points}</p>
                  <p className="text-gray-500 mt-1">نقطة</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="text-center bg-emerald-50 rounded-lg p-3">
                    <p className="text-2xl font-bold text-emerald-600">{loyalty.totalEarned}</p>
                    <p className="text-xs text-gray-500">مكتسبة</p>
                  </div>
                  <div className="text-center bg-orange-50 rounded-lg p-3">
                    <p className="text-2xl font-bold text-orange-600">{loyalty.totalRedeemed}</p>
                    <p className="text-xs text-gray-500">مستبدلة</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {subscriptions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>اشتراكاتي النشطة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {subscriptions.map((sub: any) => (
                    <div key={sub.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <Badge className="bg-emerald-100 text-emerald-700">{sub.proteinLevel} جم بروتين</Badge>
                        <Badge variant="outline">{sub.status === 'active' ? 'نشط' : sub.status}</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">الوجبات المتبقية</span>
                        <span className="font-bold text-emerald-600">{sub.remainingMeals} / {sub.totalMeals}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-emerald-500 h-2 rounded-full"
                          style={{ width: `${(sub.usedMeals / sub.totalMeals) * 100}%` }}
                        />
                      </div>
                      <Button variant="link" className="text-emerald-600 p-0 mt-2 text-sm" onClick={() => setCurrentScreen('customer-subscriptions')}>
                        إدارة الاشتراك
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="badges">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { name: 'أول طلب', icon: '🛒', desc: 'أكمل أول طلب', earned: true },
              { name: 'مشترك', icon: '💎', desc: 'اشترك في خطة', earned: true },
              { name: '10 طلبات', icon: '🏆', desc: 'أكمل 10 طلبات', earned: false },
              { name: 'نباتي', icon: '🥗', desc: 'اطلب 5 سلطات', earned: false },
              { name: 'مراجع', icon: '⭐', desc: 'أضف 3 تقييمات', earned: false },
              { name: 'صديق', icon: '👥', desc: 'ادعُ 3 أصدقاء', earned: false },
              { name: 'أسبوع كامل', icon: '📅', desc: 'التزم 7 أيام', earned: false },
              { name: 'بطل البروتين', icon: '💪', desc: '300 جم بروتين يومياً', earned: false },
              { name: 'ولاء', icon: '❤️', desc: '1000 نقطة ولاء', earned: false },
            ].map((badge) => (
              <Card key={badge.name} className={`text-center ${badge.earned ? 'border-emerald-300 bg-emerald-50' : 'opacity-50'}`}>
                <CardContent className="p-4">
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className="font-bold text-sm">{badge.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{badge.desc}</p>
                  {badge.earned && (
                    <Badge className="mt-2 bg-emerald-600 text-white text-xs">محقق</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}