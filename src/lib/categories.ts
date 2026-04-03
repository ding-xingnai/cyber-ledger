import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Car,
  Film,
  HeartPulse,
  Home,
  ShoppingBag,
  Sparkles,
  Utensils,
} from 'lucide-react';

export interface CategoryItem {
  key: string;
  label: string;
  icon: LucideIcon;
  macronClass: string;
}

/** Macron-style soft badge colors for category chips */
export const categoryList: CategoryItem[] = [
  { key: 'food', label: '餐饮', icon: Utensils, macronClass: 'bg-rose-50 text-rose-600' },
  { key: 'transport', label: '交通', icon: Car, macronClass: 'bg-sky-50 text-sky-600' },
  { key: 'shopping', label: '购物', icon: ShoppingBag, macronClass: 'bg-violet-50 text-violet-600' },
  { key: 'entertainment', label: '娱乐', icon: Film, macronClass: 'bg-amber-50 text-amber-700' },
  { key: 'health', label: '医疗', icon: HeartPulse, macronClass: 'bg-emerald-50 text-emerald-600' },
  { key: 'housing', label: '住房', icon: Home, macronClass: 'bg-orange-50 text-orange-700' },
  { key: 'salary', label: '工资', icon: Building2, macronClass: 'bg-mint-100 text-mint-600' },
  { key: 'other', label: '其他', icon: Sparkles, macronClass: 'bg-slate-100 text-slate-600' },
];

export function getCategoryMeta(label: string): CategoryItem {
  return categoryList.find((c) => c.label === label) ?? categoryList[categoryList.length - 1];
}
