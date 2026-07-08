'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, Send, CheckCheck, ShoppingCart, CreditCard, Tag, Settings, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/lib/store';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  channel: string;
  isRead: boolean;
  createdAt: string;
}

const typeIcons: Record<string, React.ElementType> = {
  order: ShoppingCart,
  subscription: CreditCard,
  promo: Tag,
  system: Settings,
  complaint: Bell,
};

const typeColors: Record<string, string> = {
  order: 'bg-blue-100 text-blue-600',
  subscription: 'bg-purple-100 text-purple-600',
  promo: 'bg-orange-100 text-orange-600',
  system: 'bg-gray-100 text-gray-600',
  complaint: 'bg-red-100 text-red-600',
};

const ADMIN_ID = 'admin';

const emptyForm = {
  target: 'all',
  targetId: '',
  title: '',
  body: '',
  channel: 'in_app',
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { setUnreadCount } = useAppStore();

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/notifications?userId=${ADMIN_ID}`);
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true, userId: ADMIN_ID }),
      });
      setUnreadCount(0);
      fetchNotifications();
      toast({ title: 'تم بنجاح', description: 'تم تعليم الكل كمقروء' });
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في التحديث', variant: 'destructive' });
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      fetchNotifications();
    } catch (err) {
      // silent fail
    }
  };

  const handleSend = async () => {
    if (!form.title || !form.body) return;
    setSaving(true);
    try {
      let userId = ADMIN_ID;
      if (form.target === 'specific' && form.targetId) {
        userId = form.targetId;
      }
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          title: form.title,
          body: form.body,
          type: 'system',
          channel: form.channel,
        }),
      });
      toast({ title: 'تم بنجاح', description: 'تم إرسال الإشعار' });
      setDialogOpen(false);
      setForm(emptyForm);
      fetchNotifications();
    } catch (err) {
      toast({ title: 'خطأ', description: 'فشل في الإرسال', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const timeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `منذ ${diffHr} ساعة`;
    return `منذ ${Math.floor(diffHr / 24)} يوم`;
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-gray-700">مركز الإشعارات</h3>
          {unreadCount > 0 && (
            <Badge className="bg-red-100 text-red-700">{unreadCount} غير مقروء</Badge>
          )}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="flex-1 sm:flex-none">
              <CheckCheck className="w-3.5 h-3.5 ml-1" />
              قراءة الكل
            </Button>
          )}
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 flex-1 sm:flex-none"
            onClick={() => { setForm(emptyForm); setDialogOpen(true); }}
          >
            <Send className="w-3.5 h-3.5 ml-1" />
            إرسال إشعار
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Bell className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p>لا توجد إشعارات</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const IconComp = typeIcons[notif.type] || Bell;
            const iconColor = typeColors[notif.type] || 'bg-gray-100 text-gray-600';
            return (
              <Card
                key={notif.id}
                className={`border-0 shadow-sm cursor-pointer transition-colors ${
                  notif.isRead ? 'opacity-70' : 'bg-emerald-50/30 border-r-4 border-r-emerald-500'
                }`}
                onClick={() => !notif.isRead && handleMarkRead(notif.id)}
              >
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconColor}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm ${notif.isRead ? 'text-gray-600' : 'font-bold text-gray-800'}`}>
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-gray-400 shrink-0">{timeAgo(notif.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">{notif.body}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="secondary" className="text-[10px]">
                        {notif.channel === 'in_app' ? 'تطبيق' : notif.channel === 'push' ? 'بوش' : notif.channel === 'sms' ? 'رسالة' : notif.channel}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Send Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إرسال إشعار</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>الجهة</Label>
              <Select value={form.target} onValueChange={(v) => setForm({ ...form, target: v })}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع العملاء</SelectItem>
                  <SelectItem value="specific">عميل محدد</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.target === 'specific' && (
              <div>
                <Label>معرف العميل</Label>
                <Input
                  value={form.targetId}
                  onChange={(e) => setForm({ ...form, targetId: e.target.value })}
                  placeholder="أدخل معرف العميل"
                  className="mt-1.5"
                  dir="ltr"
                />
              </div>
            )}
            <div>
              <Label>العنوان *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان الإشعار" className="mt-1.5" />
            </div>
            <div>
              <Label>المحتوى *</Label>
              <Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="نص الإشعار..." rows={3} className="mt-1.5" />
            </div>
            <div>
              <Label>القناة</Label>
              <Select value={form.channel} onValueChange={(v) => setForm({ ...form, channel: v })}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_app">تطبيق</SelectItem>
                  <SelectItem value="push">بوش</SelectItem>
                  <SelectItem value="sms">رسالة SMS</SelectItem>
                  <SelectItem value="whatsapp">واتساب</SelectItem>
                  <SelectItem value="email">بريد إلكتروني</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSend}
              disabled={saving || !form.title || !form.body}
            >
              {saving ? 'جاري الإرسال...' : 'إرسال'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}