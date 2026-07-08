'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, CreditCard, Search, Pause, Play, RefreshCw, Loader2, TrendingUp } from 'lucide-react';

const statusLabels: Record<string, { label: string; color: string }> = {
  active: { label: 'نشط', color: 'bg-emerald-100 text-emerald-700' },
  frozen: { label: 'مجمد', color: 'bg-blue-100 text-blue-700' },
  expired: { label: 'منتهي', color: 'bg-gray-100 text-gray-700' },
  cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
};

const proteinLabels: Record<string, string> = { '150': '150 جم', '200': '200 جم', '300': '300 جم' };

export default function AdminSubscriptions() {
  const [subs, setSubs] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const [newSub, setNewSub] = useState({
    userId: '',
    planId: '',
    proteinLevel: '150',
    dietaryGoal: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, planRes] = await Promise.all([
          fetch('/api/subscriptions?limit=100'),
          fetch('/api/subscriptions/plans'),
        ]);
        const subData = await subRes.json();
        const planData = await planRes.json();
        setSubs(subData.subscriptions || subData || []);
        setPlans(planData.plans || planData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCreate = async () => {
    try {
      await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSub),
      });
      setShowCreateDialog(false);
      const res = await fetch('/api/subscriptions?limit=100');
      const data = await res.json();
      setSubs(data.subscriptions || data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAction = async (id: string, action: string) => {
    try {
      await fetch(`/api/subscriptions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const res = await fetch('/api/subscriptions?limit=100');
      const data = await res.json();
      setSubs(data.subscriptions || data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = subs.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (search && !s.user?.name?.includes(search) && !s.user?.phone?.includes(search)) return false;
    return true;
  });

  const stats = {
    total: subs.length,
    active: subs.filter((s) => s.status === 'active').length,
    frozen: subs.filter((s) => s.status === 'frozen').length,
    revenue: subs.reduce((a: number, s: any) => a + (s.plan?.price || 0), 0),
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;
  }

  return (
    <div className="p-4 md:p-6">
      <Tabs defaultValue="subscriptions" dir="rtl">
        <TabsList className="mb-6">
          <TabsTrigger value="subscriptions">الاشتراكات</TabsTrigger>
          <TabsTrigger value="plans">الخطط</TabsTrigger>
          <TabsTrigger value="stats">الإحصائيات</TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="بحث بالاسم أو الهاتف..." className="pr-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="frozen">مجمد</SelectItem>
                <SelectItem value="expired">منتهي</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700">+ إنشاء اشتراك</Button>
              </DialogTrigger>
              <DialogContent dir="rtl">
                <DialogHeader><DialogTitle>إنشاء اشتراك جديد</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>معرف العميل</Label>
                    <Input value={newSub.userId} onChange={(e) => setNewSub({ ...newSub, userId: e.target.value })} className="mt-1" placeholder="cust1" />
                  </div>
                  <div>
                    <Label>الخطة</Label>
                    <Select value={newSub.planId} onValueChange={(v) => setNewSub({ ...newSub, planId: v })}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="اختر خطة" /></SelectTrigger>
                      <SelectContent>
                        {plans.map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>{p.nameAr} - {p.price} ر.س</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>مستوى البروتين</Label>
                    <Select value={newSub.proteinLevel} onValueChange={(v) => setNewSub({ ...newSub, proteinLevel: v })}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="150">150 جم</SelectItem>
                        <SelectItem value="200">200 جم</SelectItem>
                        <SelectItem value="300">300 جم</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>إنشاء الاشتراك</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>الخطة</TableHead>
                  <TableHead>البروتين</TableHead>
                  <TableHead>الوجبات</TableHead>
                  <TableHead>السعر</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الانتهاء</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sub) => {
                  const st = statusLabels[sub.status] || statusLabels.active;
                  return (
                    <TableRow key={sub.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{sub.user?.name || '-'}</p>
                          <p className="text-xs text-gray-500">{sub.user?.phone || ''}</p>
                        </div>
                      </TableCell>
                      <TableCell>{sub.plan?.nameAr || '-'}</TableCell>
                      <TableCell>{proteinLabels[sub.proteinLevel] || sub.proteinLevel}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{sub.usedMeals}/{sub.totalMeals}</span>
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(sub.usedMeals / sub.totalMeals) * 100}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold">{sub.plan?.price || 0} ر.س</TableCell>
                      <TableCell><Badge className={`${st.color} border-0`}>{st.label}</Badge></TableCell>
                      <TableCell className="text-sm">{new Date(sub.endDate).toLocaleDateString('ar-SA')}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {sub.status === 'active' && (
                            <Button size="sm" variant="outline" className="text-blue-600 h-7 px-2" onClick={() => handleAction(sub.id, 'freeze')}>
                              <Pause className="w-3 h-3" />
                            </Button>
                          )}
                          {sub.status === 'frozen' && (
                            <Button size="sm" variant="outline" className="text-emerald-600 h-7 px-2" onClick={() => handleAction(sub.id, 'unfreeze')}>
                              <Play className="w-3 h-3" />
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="text-orange-600 h-7 px-2" onClick={() => handleAction(sub.id, 'renew')}>
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="plans">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan: any) => (
              <Card key={plan.id} className="border-2 border-emerald-200">
                <CardHeader>
                  <CardTitle className="text-lg">{plan.nameAr}</CardTitle>
                  <p className="text-sm text-gray-500">{plan.nameEn}</p>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emerald-600 mb-4">{plan.price} ر.س</div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>نوع الاشتراك</span>
                      <Badge variant="outline">{plan.type === 'weekly' ? 'أسبوعي' : 'شهري'}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>وجبات/يوم</span>
                      <span className="font-bold">{plan.mealsPerDay}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>عدد الأيام</span>
                      <span className="font-bold">{plan.daysCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>إجمالي الوجبات</span>
                      <span className="font-bold text-emerald-600">{plan.mealsPerDay * plan.daysCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>سعر الوجبة</span>
                      <span className="font-bold">{(plan.price / (plan.mealsPerDay * plan.daysCount)).toFixed(1)} ر.س</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-3xl font-bold">{stats.total}</p>
                <p className="text-sm text-gray-500">إجمالي الاشتراكات</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-3xl font-bold text-green-600">{stats.active}</p>
                <p className="text-sm text-gray-500">اشتراكات نشطة</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Pause className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-3xl font-bold text-blue-600">{stats.frozen}</p>
                <p className="text-sm text-gray-500">اشتراكات مجمدة</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <p className="text-3xl font-bold text-orange-600">{stats.revenue.toFixed(0)}</p>
                <p className="text-sm text-gray-500">إجمالي الإيرادات (ر.س)</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>توزيع خطط الاشتراك</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {plans.map((plan: any) => {
                  const count = subs.filter((s: any) => s.planId === plan.id).length;
                  const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
                  return (
                    <div key={plan.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{plan.nameAr}</span>
                        <span className="font-bold">{count} ({pct.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div className="bg-emerald-500 h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}