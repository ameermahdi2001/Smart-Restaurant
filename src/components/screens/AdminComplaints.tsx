'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, ChevronDown, ChevronUp, Send, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Complaint {
  id: string;
  userId: string;
  orderId: string | null;
  subject: string;
  description: string;
  status: string;
  priority: string;
  response: string | null;
  assignedTo: string | null;
  createdAt: string;
  user: { id: string; name: string; phone: string; avatar: string | null };
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
}

const priorityMap: Record<string, { label: string; color: string }> = {
  critical: { label: 'عاجل', color: 'bg-red-100 text-red-700' },
  high: { label: 'عالي', color: 'bg-orange-100 text-orange-700' },
  medium: { label: 'متوسط', color: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'منخفض', color: 'bg-emerald-100 text-emerald-700' },
};

const statusMap: Record<string, { label: string; color: string }> = {
  open: { label: 'مفتوح', color: 'bg-red-100 text-red-700' },
  in_progress: { label: 'قيد التنفيذ', color: 'bg-yellow-100 text-yellow-700' },
  resolved: { label: 'محلول', color: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'مغلق', color: 'bg-gray-100 text-gray-600' },
  rejected: { label: 'مرفوض', color: 'bg-gray-100 text-gray-600' },
};

const statusOptions = ['open', 'in_progress', 'resolved', 'closed'];

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [response, setResponse] = useState('');
  const [assignTo, setAssignTo] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [compRes, staffRes] = await Promise.all([
        fetch('/api/complaints'),
        fetch('/api/users?active=false'),
      ]);
      const compData = await compRes.json();
      const staffData = await staffRes.json();
      setComplaints(compData.complaints || []);
      setStaff(
        (staffData.users || [])
          .filter((u: any) => u.role !== 'customer')
          .map((u: any) => ({ id: u.id, name: u.name, role: u.role }))
      );
    } catch (err) {
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    const complaint = complaints.find((c) => c.id === id);
    setExpandedId(id);
    setResponse(complaint?.response || '');
    setAssignTo(complaint?.assignedTo || '');
    setStatus(complaint?.status || '');
  };

  const handleUpdate = async () => {
    if (!expandedId) return;
    setSaving(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: expandedId,
          status: status || undefined,
          response: response || undefined,
          assignedTo: assignTo || undefined,
        }),
      });
      if (res.ok) {
        toast({ title: 'تم بنجاح', description: 'تم تحديث الشكوى' });
        fetchData();
      } else {
        toast({ title: 'خطأ', description: 'فشل في التحديث', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'خطأ', description: 'حدث خطأ', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Stats */}
      <div className="flex flex-wrap gap-3">
        <Badge className="bg-red-100 text-red-700 px-3 py-1">
          مفتوح: {complaints.filter((c) => c.status === 'open').length}
        </Badge>
        <Badge className="bg-yellow-100 text-yellow-700 px-3 py-1">
          قيد التنفيذ: {complaints.filter((c) => c.status === 'in_progress').length}
        </Badge>
        <Badge className="bg-emerald-100 text-emerald-700 px-3 py-1">
          محلول: {complaints.filter((c) => c.status === 'resolved').length}
        </Badge>
        <Badge className="bg-gray-100 text-gray-600 px-3 py-1">
          مغلق: {complaints.filter((c) => c.status === 'closed').length}
        </Badge>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-240px)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-bold text-gray-600 w-8"></TableHead>
                <TableHead className="text-xs font-bold text-gray-600">العميل</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden md:table-cell">الموضوع</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الأولوية</TableHead>
                <TableHead className="text-xs font-bold text-gray-600">الحالة</TableHead>
                <TableHead className="text-xs font-bold text-gray-600 hidden lg:table-cell">التاريخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-gray-400">
                    <AlertTriangle className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>لا توجد شكاوى</p>
                  </TableCell>
                </TableRow>
              ) : (
                complaints.map((complaint) => {
                  const pri = priorityMap[complaint.priority] || priorityMap.medium;
                  const st = statusMap[complaint.status] || statusMap.open;
                  const isExpanded = expandedId === complaint.id;
                  return (
                    <React.Fragment key={complaint.id}>
                      <TableRow
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleExpand(complaint.id)}
                      >
                        <TableCell>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{complaint.user.name}</p>
                            <p className="text-xs text-gray-400">{complaint.user.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span className="text-sm text-gray-700">{complaint.subject}</span>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] px-1.5 py-0 ${pri.color}`} variant="secondary">
                            {pri.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] px-1.5 py-0 ${st.color}`} variant="secondary">
                            {st.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <span className="text-sm text-gray-500">
                            {new Date(complaint.createdAt).toLocaleDateString('ar-SA')}
                          </span>
                        </TableCell>
                      </TableRow>

                      {/* Expanded */}
                      {isExpanded && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-gray-50 p-4">
                            <div className="max-w-3xl mx-auto space-y-4">
                              <div>
                                <p className="text-xs font-bold text-gray-600 mb-1">الموضوع</p>
                                <p className="text-sm font-medium text-gray-800">{complaint.subject}</p>
                              </div>
                              <div>
                                <p className="text-xs font-bold text-gray-600 mb-1">الوصف</p>
                                <p className="text-sm text-gray-700 bg-white p-3 rounded-lg border border-gray-100">
                                  {complaint.description}
                                </p>
                              </div>
                              {complaint.response && (
                                <div>
                                  <p className="text-xs font-bold text-gray-600 mb-1">الرد السابق</p>
                                  <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                                    {complaint.response}
                                  </p>
                                </div>
                              )}
                              <Separator />
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label>تحديث الحالة</Label>
                                  <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger className="mt-1.5">
                                      <SelectValue placeholder="اختر الحالة" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {statusOptions.map((s) => (
                                        <SelectItem key={s} value={s}>
                                          {statusMap[s]?.label || s}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>تعيين إلى</Label>
                                  <Select value={assignTo} onValueChange={setAssignTo}>
                                    <SelectTrigger className="mt-1.5">
                                      <SelectValue placeholder="اختر موظف" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {staff.map((s) => (
                                        <SelectItem key={s.id} value={s.id}>
                                          {s.name} ({s.role})
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div>
                                <Label>الرد</Label>
                                <Textarea
                                  value={response}
                                  onChange={(e) => setResponse(e.target.value)}
                                  placeholder="اكتب الرد هنا..."
                                  rows={3}
                                  className="mt-1.5"
                                />
                              </div>
                              <div className="flex justify-end">
                                <Button
                                  className="bg-emerald-600 hover:bg-emerald-700"
                                  onClick={handleUpdate}
                                  disabled={saving}
                                >
                                  <Send className="w-4 h-4 ml-2" />
                                  {saving ? 'جاري الحفظ...' : 'تحديث الشكوى'}
                                </Button>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}