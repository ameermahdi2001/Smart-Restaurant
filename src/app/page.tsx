'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { ScreenId } from '@/lib/types';
import { AppSidebar, TopBar } from '@/components/layout/Sidebar';
import CustomerMenu from '@/components/screens/CustomerMenu';
import CustomerCart from '@/components/screens/CustomerCart';
import CustomerSubscriptions from '@/components/screens/CustomerSubscriptions';
import CustomerMealBuilder from '@/components/screens/CustomerMealBuilder';
import CustomerNutrition from '@/components/screens/CustomerNutrition';
import CustomerOrders from '@/components/screens/CustomerOrders';
import CustomerProfile from '@/components/screens/CustomerProfile';
import AdminDashboard from '@/components/screens/AdminDashboard';
import AdminMenu from '@/components/screens/AdminMenu';
import AdminDailyMenu from '@/components/screens/AdminDailyMenu';
import AdminCustomers from '@/components/screens/AdminCustomers';
import AdminSubscriptionsScreen from '@/components/screens/AdminSubscriptionsScreen';
import AdminInventory from '@/components/screens/AdminInventory';
import AdminStaff from '@/components/screens/AdminStaff';
import AdminCoupons from '@/components/screens/AdminCoupons';
import AdminComplaints from '@/components/screens/AdminComplaints';
import AdminReviews from '@/components/screens/AdminReviews';
import AdminNotifications from '@/components/screens/AdminNotifications';
import AdminGiftCards from '@/components/screens/AdminGiftCards';
import LoyaltyWalletScreen from '@/components/screens/LoyaltyWalletScreen';
import POSScreen from '@/components/screens/POSScreen';
import KitchenDisplay from '@/components/screens/KitchenDisplay';
import DeliveryScreen from '@/components/screens/DeliveryScreen';
import CallCenterScreen from '@/components/screens/CallCenterScreen';
import ReportsScreen from '@/components/screens/ReportsScreen';

const SCREEN_MAP: Partial<Record<ScreenId, React.ComponentType>> = {
  'customer-menu': CustomerMenu,
  'customer-cart': CustomerCart,
  'customer-subscriptions': CustomerSubscriptions,
  'customer-meal-builder': CustomerMealBuilder,
  'customer-nutrition': CustomerNutrition,
  'customer-orders': CustomerOrders,
  'customer-profile': CustomerProfile,
  'admin-dashboard': AdminDashboard,
  'admin-menu': AdminMenu,
  'admin-daily-menu': AdminDailyMenu,
  'admin-open-day': AdminDailyMenu,
  'admin-customers': AdminCustomers,
  'admin-subscriptions': AdminSubscriptionsScreen,
  'admin-inventory': AdminInventory,
  'admin-staff': AdminStaff,
  'admin-coupons': AdminCoupons,
  'admin-complaints': AdminComplaints,
  'admin-reviews': AdminReviews,
  'admin-notifications': AdminNotifications,
  'admin-gift-cards': AdminGiftCards,
  'pos': POSScreen,
  'kitchen': KitchenDisplay,
  'delivery': DeliveryScreen,
  'callcenter': CallCenterScreen,
  'reports': ReportsScreen,
  'loyalty-wallet': LoyaltyWalletScreen,
};

function ScreenRouter() {
  const { currentScreen } = useAppStore();
  const ScreenComponent = SCREEN_MAP[currentScreen];
  if (ScreenComponent) {
    return <ScreenComponent />;
  }
  return null;
}

export default function Home() {
  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <AppSidebar />
      <div className="lg:mr-64 min-h-screen flex flex-col">
        <TopBar />
        <main className="flex-1">
          <ScreenRouter />
        </main>
      </div>
    </div>
  );
}