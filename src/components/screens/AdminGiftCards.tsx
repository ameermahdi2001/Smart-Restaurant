'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Gift, Plus, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GiftCardItem {
  id: string;
  code: string;
  value: number;
  balance: number;
  isActive: boolean;
  usedBy: string | null;
  createdAt: string;
}

// Mock data since there's no dedicated gift card API endpoint
const mockGiftCards: GiftCardItem[] = [
  { id: '1', code: 'GIFT-0001-ABCD', value: 100, balance: 100, isActive: true, usedBy: null, createdAt: '2024-12-01T10:00:00Z' },
  { id: '2', code: 'GIFT-0002-EFGH', value: 200, balance: 75, isActive: true, usedBy: 'عميل أحمد', createdAt: '2024-12-02T14:00:00Z' },
  { id: '3', code: 'GIFT-0003-IJKL', value: 50, balance: 0, isActive: false, usedBy: 'عميل سارة', createdAt: '2024-11-15T09:00:00Z' },
  { id: '4', code: 'GIFT-0004-MNOP', value: 150, balance: 150, isActive: true, usedBy: null, createdAt: '2024-12-05T16:00:00Z' },
  { id: '5', code: 'GIFT-0005-QRST', value: 300, balance: 300, isActive: true, usedBy: null, createdAt: '2024-12-06T08:00:00Z' },
];

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'GIFT-';
  code += String(Math.floor(Math.random() * 9000) + 1000) + '-';
  for (let i = 0; i < 4; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return code;
}

export default function AdminGiftCards() {
  const [cards, setCards] = useState<GiftCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [value, setValue] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      // Try fetching from API, fall back to mock
      try {
        const res = await fetch('/api/gift-cards');
        if (res.ok) {
          const data = await res.json();
          setCards(data);
          return;
        }
      } catch {}
      // Use mock data
      setCards(mockGiftCards);
    } catch (err) {
      setCards(mockGiftCards);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const openCreateDialog = () => {
    setValue('');
    setGeneratedCode(generateCode());
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!value) return;
    setSaving(true);
    try {
      const newCard: GiftCardItem = {
        id: String(Date.now()),
        code: generatedCode,
        value: parseFloat(value),
        balance: parseFloat(value),
        isActive: true,
        usedBy: null,
        createdAt: new Date().toISOString(),
      };
      setCards((prev) => [newCard, ...prev]);
      toast({ title: 'تم بنجاح', description: `تم إنشاء بطاقة هدية بقيمة ${value} ر.س` });
      setDialogOpen(false);
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في إنشاء البطاقة', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-bold text-gray-700">بطاقات الهدايا ({cards.length})</h3>
          <p className="text-xs text-gray-400 mt-0.5">إدارة بطاقات الهدايا والقيم المخزنة</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreateDialog}>
          <Plus className="w-4 h-4 ml-2" />
          إنشاء بطاقة هدية
        </Button>
      </div>

      {/* Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-400">
            <Gift className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p>لا توجد بطاقات هدايا</p>
          </div>
        ) : (
          cards.map((card) => (
            <Card key={card.id} className={`border-0 shadow-sm ${!card.isActive ? 'opacity-60' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-800">{card.value} ر.س</p>
                      <p className="text-xs text-gray-400">الرصيد: {card.balance} ر.س</p>
                    </div>
                  </div>
                  <Badge
                    className={`text-[10px] px-1.5 py-0 ${
                      card.isActive
                        ? card.balance > 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-orange-100 text-orange-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    variant="secondary"
                  >
                    {card.isActive ? (card.balance > 0 ? 'نشطة' : 'مستخدمة') : 'معطلة'}
                  </Badge>
                </div>

                <div className="bg-gray-50 rounded-lg p-2.5 mb-3 flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-gray-700" dir="ltr">{card.code}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => copyCode(card.code, card.id)}
                  >
                    {copiedId === card.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </Button>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>تاريخ الإنشاء: {new Date(card.createdAt).toLocaleDateString('ar-SA')}</span>
                  {card.usedBy && <span>المستخدم: {card.usedBy}</span>}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء بطاقة هدية</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500 mb-1">الكود</p>
              <p className="font-mono text-lg font-bold text-emerald-600" dir="ltr">{generatedCode}</p>
            </div>
            <div>
              <Label>القيمة (ر.س) *</Label>
              <Input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="100"
                className="mt-1.5"
                min="1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={setDialogOpen}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleCreate}
              disabled={saving || !value}
            >
              {saving ? 'جاري الإنشاء...' : 'إنشاء'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}