'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserCog, Plus, Pencil, Star, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  staffProfile: {
    shift: string | null;
    station: string | null;
    rating: number;
    hireDate: string;
  } | null;
}

const roleLabels: Record<string, { label: string; color: string }> = {
  admin: { label: 'أدمن', color: 'bg-red-100 text-red-700' },
  manager: { label: 'مدير', color: 'bg-purple-100 text-purple-700' },
  cashier: { label: 'كاشير', color: 'bg-blue-100 text-blue-700' },
  chef: { label: 'شيف', color: 'bg-orange-100 text-orange-700' },
  delivery: { label: 'سائق', color: 'bg-emerald-100 text-emerald-700' },
  callcenter: { label: 'كول سنتر', color: 'bg-yellow-100 text-yellow-700' },
  staff: { label: 'موظف', color: 'bg-gray-100 text-gray-700' },
};

const shiftLabels: Record<string, string> = {
  morning: 'صباحي',
  evening: 'مسائي',
  night: 'ليلي',
  split: 'مقسم',
};

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'staff',
  shift: '',
  station: '',
};

export default function AdminStaff() {
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users?active=false');
      const data = await res.json();
      setStaff((data.users || []).filter((u: StaffUser) => u.role !== 'customer'));
    } catch (err) {
      console.error('Error fetching staff:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const filtered = useMemo(() => {
    if (roleFilter === 'all') return staff;
    return staff.filter((s) => s.role === roleFilter);
  }, [staff, roleFilter]);

  const roles = useMemo(() => {
    const set = new Set(staff.map((s) => s.role));
    return Array.from(set);
  }, [staff]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (user: StaffUser) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      password: '',
      role: user.role,
      shift: user.staffProfile?.shift || '',
      station: user.staffProfile?.station || '',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.email || !form.phone) return;
    setSaving(true);
    try {
      const body: any = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        shift: form.shift || undefined,
        station: form.station || undefined,
      };
      if (form.password) body.password = form.password;

      const url = editing ? `/api/users/${editing.id}` : '/api/users';
      const method = editing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast({ title: 'تم بنجاح', description: editing ? 'تم تحديث بيانات الموظف' : 'تم إضافة الموظف' });
        setDialogOpen(false);
        fetchStaff();
      } else {
        const err = await res.json();
        toast({ title: 'خطأ', description: err.error || 'فشل في الحفظ', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ غير متوقع', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex gap-3">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="كل الأدوار" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الأدوار</SelectItem>
            {roles.map((r) => (
              <SelectItem key={r} value={r}>
                {roleLabels[r]?.label || r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto" onClick={openCreate}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة موظف
        </Button>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-260px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600">الاسم</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الدور</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">المحطة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">الشيفت</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">التقييم</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden xl:table-cell">تاريخ التعيين</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 text-center">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-gray-400">
                    <UserCog className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا يوجد موظفين</p>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((user) => (
                  <TableRow key={user.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                          <User className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.phone}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] px-1.5 py-0 ${roleLabels[user.role]?.color || 'bg-gray-100 text-gray-700'}`} variant="secondary">
                        {roleLabels[user.role]?.label || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="text-sm text-gray-600">{user.staffProfile?.station || '—'}</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600">
                        {shiftLabels[user.staffProfile?.shift || ''] || user.staffProfile?.shift || '—'}
                      </span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium">{user.staffProfile?.rating.toFixed(1) || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <span className="text-sm text-gray-600">
                        {user.staffProfile?.hireDate
                          ? new Date(user.staffProfile.hireDate).toLocaleDateString('ar-SA')
                          : new Date(user.createdAt).toLocaleDateString('ar-SA')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`text-[10px] px-1.5 py-0 ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}
                        variant="secondary"
                      >
                        {user.isActive ? 'نشط' : 'غير نشط'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(user)}>
                        <Pencil className="w-3.5 h-3.5 text-blue-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editing ? 'تعديل موظف' : 'إضافة موظف جديد'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>الاسم *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسم الموظف" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>البريد الإلكتروني *</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" dir="ltr" />
              </div>
              <div className="space-y-2">
                <Label>الهاتف *</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="05xxxxxxxx" />
              </div>
            </div>
            {!editing && (
              <div className="space-y-2">
                <Label>كلمة المرور</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="كلمة المرور" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>الدور</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([key, val]) => (
                      <SelectItem key={key} value={key}>{val.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>الشيفت</Label>
                <Select value={form.shift} onValueChange={(v) => setForm({ ...form, shift: v })}>
                  <SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">صباحي</SelectItem>
                    <SelectItem value="evening">مسائي</SelectItem>
                    <SelectItem value="night">ليلي</SelectItem>
                    <SelectItem value="split">مقسم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>المحطة</Label>
              <Input value={form.station} onChange={(e) => setForm({ ...form, station: e.target.value })} placeholder="مثال: الشوي، السلطات" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSave}
              disabled={saving || !form.name || !form.email || !form.phone}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}