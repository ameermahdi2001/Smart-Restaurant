'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { ScreenId } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  Leaf,
  UtensilsCrossed,
  ShoppingCart,
  CreditCard,
  ChefHat,
  Heart,
  ClipboardList,
  User,
  LayoutDashboard,
  BookOpen,
  CalendarPlus,
  Users,
  Package,
  UserCog,
  Ticket,
  AlertTriangle,
  Star,
  Bell,
  Receipt,
  Flame,
  Truck,
  Headphones,
  BarChart3,
  Wallet,
  Menu,
  Gift,
} from 'lucide-react';

export function getScreenTitle(screenId: ScreenId): string {
  const titles: Record<ScreenId, string> = {
    'customer-menu': 'المنيو',
    'customer-cart': 'السلة',
    'customer-subscriptions': 'الاشتراكات',
    'customer-meal-builder': 'بناء وجبة',
    'customer-nutrition': 'التغذية',
    'customer-orders': 'طلباتي',
    'customer-profile': 'حسابي',
    'admin-dashboard': 'لوحة التحكم',
    'admin-menu': 'إدارة المنيو',
    'admin-daily-menu': 'فتح يوم جديد',
    'admin-customers': 'العملاء',
    'admin-subscriptions': 'الاشتراكات',
    'admin-inventory': 'المخزون',
    'admin-staff': 'الموظفين',
    'admin-coupons': 'الكوبونات',
    'admin-complaints': 'الشكاوى',
    'admin-reviews': 'التقييمات',
    'admin-notifications': 'الإشعارات',
    'admin-gift-cards': 'بطاقات الهدايا',
    'admin-open-day': 'فتح يوم جديد',
    'pos': 'الكاشير',
    'kitchen': 'المطبخ',
    'delivery': 'الدليفري',
    'callcenter': 'الكول سنتر',
    'reports': 'التقارير والإحصائيات',
    'loyalty-wallet': 'المحفظة والولاء',
  };
  return titles[screenId];
}

interface NavItem {
  id: ScreenId;
  label: string;
  icon: React.ElementType;
}

const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: 'العميل',
    items: [
      { id: 'customer-menu', label: 'المنيو', icon: UtensilsCrossed },
      { id: 'customer-cart', label: 'السلة', icon: ShoppingCart },
      { id: 'customer-subscriptions', label: 'الاشتراكات', icon: CreditCard },
      { id: 'customer-meal-builder', label: 'بناء وجبة', icon: ChefHat },
      { id: 'customer-nutrition', label: 'التغذية', icon: Heart },
      { id: 'customer-orders', label: 'طلباتي', icon: ClipboardList },
      { id: 'customer-profile', label: 'حسابي', icon: User },
    ],
  },
  {
    title: 'الأدمن',
    items: [
      { id: 'admin-dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
      { id: 'admin-menu', label: 'إدارة المنيو', icon: BookOpen },
      { id: 'admin-open-day', label: 'فتح يوم جديد', icon: CalendarPlus },
      { id: 'admin-customers', label: 'العملاء', icon: Users },
      { id: 'admin-subscriptions', label: 'الاشتراكات', icon: CreditCard },
      { id: 'admin-inventory', label: 'المخزون', icon: Package },
      { id: 'admin-staff', label: 'الموظفين', icon: UserCog },
      { id: 'admin-coupons', label: 'الكوبونات', icon: Ticket },
      { id: 'admin-complaints', label: 'الشكاوى', icon: AlertTriangle },
      { id: 'admin-reviews', label: 'التقييمات', icon: Star },
      { id: 'admin-notifications', label: 'الإشعارات', icon: Bell },
      { id: 'admin-gift-cards', label: 'بطاقات الهدايا', icon: Gift },
    ],
  },
  {
    title: 'العمليات',
    items: [
      { id: 'pos', label: 'الكاشير', icon: Receipt },
      { id: 'kitchen', label: 'المطبخ', icon: Flame },
      { id: 'delivery', label: 'الدليفري', icon: Truck },
      { id: 'callcenter', label: 'الكول سنتر', icon: Headphones },
    ],
  },
  {
    title: 'التقارير',
    items: [
      { id: 'reports', label: 'التقارير والإحصائيات', icon: BarChart3 },
    ],
  },
  {
    title: 'أخرى',
    items: [
      { id: 'loyalty-wallet', label: 'المحفظة والولاء', icon: Wallet },
    ],
  },
];

function SidebarContent() {
  const { currentScreen, setCurrentScreen, cart, unreadCount } = useAppStore();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-700">
        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
          <Leaf className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">Healthy Food</h1>
          <p className="text-gray-400 text-xs">إدارة المطعم</p>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-3">
        <div className="px-3 space-y-5">
          {navSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-gray-400 text-[11px] font-semibold uppercase tracking-wider px-3 mb-2">
                {section.title}
              </h3>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentScreen(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-right',
                        isActive
                          ? 'bg-emerald-600 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {item.id === 'customer-cart' && cartCount > 0 && (
                        <Badge className="bg-emerald-500 text-white text-[10px] px-1.5 min-w-[20px] justify-center">
                          {cartCount}
                        </Badge>
                      )}
                      {item.id === 'admin-notifications' && unreadCount > 0 && (
                        <Badge className="bg-red-500 text-white text-[10px] px-1.5 min-w-[20px] justify-center">
                          {unreadCount}
                        </Badge>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-700">
        <p className="text-gray-500 text-[11px] text-center">© 2024 Healthy Food</p>
      </div>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden lg:block fixed right-0 top-0 h-full w-64 bg-gray-900 z-40">
      <SidebarContent />
    </aside>
  );
}

export function TopBar() {
  const { currentScreen, setCurrentScreen, cart, unreadCount } = useAppStore();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const title = getScreenTitle(currentScreen);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
      {/* Mobile hamburger */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-gray-700">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 p-0 bg-gray-900 border-gray-700 [&>button]:left-3 [&>button]:right-auto">
            <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Title */}
      <h2 className="text-lg font-bold text-gray-800 flex-1">{title}</h2>

      {/* Notification bell */}
      <Button
        variant="ghost"
        size="icon"
        className="relative text-gray-600 hover:text-gray-800"
        onClick={() => setCurrentScreen('admin-notifications')}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -left-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center min-w-[18px]">
            {unreadCount}
          </span>
        )}
      </Button>

      {/* Cart button */}
      <Button
        variant="ghost"
        size="icon"
        className="relative text-gray-600 hover:text-gray-800"
        onClick={() => setCurrentScreen('customer-cart')}
      >
        <ShoppingCart className="w-5 h-5" />
        {cartCount > 0 && (
          <span className="absolute -top-0.5 -left-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center min-w-[18px]">
            {cartCount}
          </span>
        )}
      </Button>
    </header>
  );
}