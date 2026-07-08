'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Star, Gift, CreditCard, ArrowUpRight, ArrowDownLeft, TrendingUp, Ticket, Loader2, History } from 'lucide-react';

export default function LoyaltyWallet() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('wallets');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/customers?limit=50');
        const data = await res.json();
        setCustomers(data.customers || data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;
  }

  const totalWalletBalance = customers.reduce((a: number, c: any) => a + (c.wallet?.balance || 0), 0);
  const totalLoyaltyPoints = customers.reduce((a: number, c: any) => a + (c.loyaltyPoints?.points || 0), 0);
  const totalCashback = customers.reduce((a: number, c: any) => a + (c.loyaltyPoints?.totalEarned || 0), 0);

  return (
    <div className="p-4 md:p-6">
      <Tabs value={tab} onValueChange={setTab} dir="rtl">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="wallets">المحافظ</TabsTrigger>
          <TabsTrigger value="loyalty">نقاط الولاء</TabsTrigger>
          <TabsTrigger value="giftcards">بطاقات الهدايا</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">
              <CardContent className="p-6">
                <Wallet className="w-8 h-8 mb-3 text-emerald-200" />
                <p className="text-emerald-100 text-sm">إجمالي أرصدة المحافظ</p>
                <p className="text-3xl font-bold mt-1">{totalWalletBalance.toFixed(0)} ر.س</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white">
              <CardContent className="p-6">
                <Star className="w-8 h-8 mb-3 text-yellow-200" />
                <p className="text-yellow-100 text-sm">إجمالي نقاط الولاء</p>
                <p className="text-3xl font-bold mt-1">{totalLoyaltyPoints.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-orange-400 to-orange-600 text-white">
              <CardContent className="p-6">
                <TrendingUp className="w-8 h-8 mb-3 text-orange-200" />
                <p className="text-orange-100 text-sm">إجمالي النقاط المكتسبة</p>
                <p className="text-3xl font-bold mt-1">{totalCashback.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-400 to-purple-600 text-white">
              <CardContent className="p-6">
                <Gift className="w-8 h-8 mb-3 text-purple-200" />
                <p className="text-purple-100 text-sm">بطاقات الهدايا النشطة</p>
                <p className="text-3xl font-bold mt-1">2</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>أفضل العملاء - نقاط الولاء</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {customers
                  .filter((c) => c.loyaltyPoints)
                  .sort((a: any, b: any) => (b.loyaltyPoints?.points || 0) - (a.loyaltyPoints?.points || 0))
                  .slice(0, 5)
                  .map((c: any, i: number) => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-gray-300 w-8">#{i + 1}</span>
                        <div>
                          <p className="font-medium">{c.name}</p>
                          <p className="text-xs text-gray-500">{c.phone}</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-yellow-600">{c.loyaltyPoints?.points || 0} نقطة</p>
                        <p className="text-xs text-gray-500">مكتسبة: {c.loyaltyPoints?.totalEarned || 0}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wallets">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>الرصيد الحالي</TableHead>
                  <TableHead>إجمالي الكاشباك</TableHead>
                  <TableHead>إجمالي المسترجعات</TableHead>
                  <TableHead>إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-gray-500">{c.phone}</TableCell>
                    <TableCell>
                      <span className="font-bold text-emerald-600">{(c.wallet?.balance || 0).toFixed(2)} ر.س</span>
                    </TableCell>
                    <TableCell>{(c.wallet?.totalCashback || 0).toFixed(2)} ر.س</TableCell>
                    <TableCell>{(c.wallet?.totalRefunds || 0).toFixed(2)} ر.س</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" className="text-emerald-600 h-7 text-xs">
                        <CreditCard className="w-3 h-3 ml-1" />
                        تعديل
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="loyalty">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>النقاط الحالية</TableHead>
                  <TableHead>المكتسبة</TableHead>
                  <TableHead>المستبدلة</TableHead>
                  <TableHead>تاريخ آخر نشاط</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-gray-500">{c.phone}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold">{c.loyaltyPoints?.points || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <ArrowUpRight className="w-3 h-3 text-green-500" />
                        {c.loyaltyPoints?.totalEarned || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <ArrowDownLeft className="w-3 h-3 text-red-500" />
                        {c.loyaltyPoints?.totalRedeemed || 0}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <History className="w-3 h-3" />
                        {c.loyaltyPoints ? 'نشط' : '-'}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="giftcards">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {[
              { code: 'GIFT-001', value: 200, balance: 200, usedBy: null, active: true },
              { code: 'GIFT-002', value: 500, balance: 0, usedBy: 'محمد يوسف', active: false },
              { code: 'GIFT-003', value: 300, balance: 150, usedBy: 'فاطمة أحمد', active: true },
            ].map((card) => (
              <Card key={card.code} className={card.active ? 'border-emerald-200' : 'border-gray-200 opacity-70'}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <Ticket className="w-8 h-8 text-emerald-600" />
                    <Badge className={card.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                      {card.active ? 'نشطة' : 'مستخدمة'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">كود البطاقة</p>
                  <p className="font-mono font-bold text-lg mb-3">{card.code}</p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500">القيمة</p>
                      <p className="font-bold">{card.value} ر.س</p>
                    </div>
                    <div>
                      <p className="text-gray-500">المتبقي</p>
                      <p className="font-bold text-emerald-600">{card.balance} ر.س</p>
                    </div>
                  </div>
                  {card.usedBy && (
                    <p className="text-xs text-gray-500 mt-2">المستخدم: {card.usedBy}</p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-8">تعطيل</Button>
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-8">إعادة شحن</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-emerald-600" />
                إنشاء بطاقة هدية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="text-sm text-gray-600">القيمة (ر.س)</label>
                  <input type="number" className="w-full border rounded-lg p-2 mt-1" placeholder="200" />
                </div>
                <div>
                  <label className="text-sm text-gray-600">عدد البطاقات</label>
                  <input type="number" className="w-full border rounded-lg p-2 mt-1" placeholder="1" defaultValue="1" />
                </div>
                <Button className="bg-emerald-600 hover:bg-emerald-700 h-10">إنشاء</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}