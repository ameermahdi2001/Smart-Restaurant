export type ScreenId =
  | 'customer-menu' | 'customer-cart' | 'customer-subscriptions' | 'customer-meal-builder' | 'customer-nutrition' | 'customer-orders' | 'customer-profile'
  | 'admin-dashboard' | 'admin-menu' | 'admin-daily-menu' | 'admin-customers' | 'admin-subscriptions' | 'admin-inventory' | 'admin-staff' | 'admin-coupons' | 'admin-complaints' | 'admin-reviews' | 'admin-notifications' | 'admin-gift-cards' | 'admin-open-day'
  | 'pos' | 'kitchen' | 'delivery' | 'callcenter' | 'reports' | 'loyalty-wallet';

export interface CartItem {
  id: string;
  mealId: string;
  mealName: string;
  nameAr: string;
  price: number;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  customizations: any;
  dailyMenuMealId?: string;
}

export interface MealData {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  image: string | null;
  basePrice: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  prepTime: number;
  avgRating: number;
  category: { id: string; nameAr: string; nameEn: string } | null;
  mealOptions: { id: string; type: string; nameAr: string; nameEn: string; priceChange: number; calChange: number; protChange: number; carbChange: number; fatChange: number }[];
  _maxQty?: number;
  _currentQty?: number;
  _remaining?: number;
  _priceOverride?: number | null;
  _dailyMenuMealId?: string;
}

export interface OrderData {
  id: string;
  orderNumber: string;
  type: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  address: string | null;
  notes: string | null;
  tip: number;
  createdAt: string;
  items: {
    id: string;
    mealName: string;
    price: number;
    quantity: number;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    customizations: string;
    specialNotes: string | null;
    station: string | null;
    meal: { nameAr: string; image: string | null } | null;
  }[];
  user: { id: string; name: string; phone: string } | null;
}