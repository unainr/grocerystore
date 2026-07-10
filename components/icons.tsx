// components/icon.tsx
"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";
import {
  // navigation
  DashboardSquare01Icon,
  PackageIcon,
  ShoppingCart01Icon,
  Tag01Icon,
  Store01Icon,
  UserIcon,
  UserGroupIcon,
  Settings01Icon,
  Logout01Icon,
  Home01Icon,

  // actions
  PlusSignIcon,
  PencilEdit01Icon,
  Delete01Icon,
  Search01Icon,
  FilterIcon,
  Download04Icon,
  Upload04Icon,

  // ui / layout
  Notification03Icon,
  Menu01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  MoreVerticalIcon,

  // dashboard / stats
  ChartLineData01Icon,
  Analytics01Icon,
  Wallet01Icon,
  MoneyBag02Icon,
  Calendar03Icon,

  // grocery / orders specific
  TruckDeliveryIcon,
  Building02Icon,
  Mail01Icon,
  Call02Icon,
  Location01Icon,
  Image01Icon,
  Sun03Icon,
  Moon02Icon,
} from "@hugeicons/core-free-icons";

export const Icons = {
  // navigation
  dashboard: DashboardSquare01Icon,
  home: Home01Icon,
  products: PackageIcon,
  orders: ShoppingCart01Icon,
  categories: Tag01Icon,
  store: Store01Icon,
  user: UserIcon,
  customers: UserGroupIcon,
  settings: Settings01Icon,
  logout: Logout01Icon,

  // actions
  add: PlusSignIcon,
  edit: PencilEdit01Icon,
  delete: Delete01Icon,
  search: Search01Icon,
  filter: FilterIcon,
  download: Download04Icon,
  upload: Upload04Icon,

  // ui
  notification: Notification03Icon,
  menu: Menu01Icon,
  arrowLeft: ArrowLeft01Icon,
  arrowRight: ArrowRight01Icon,
  arrowUp: ArrowUp01Icon,
  arrowDown: ArrowDown01Icon,
  close: Cancel01Icon,
  check: CheckmarkCircle02Icon,
  moreVertical: MoreVerticalIcon,
  // dashboard/stats
  chart: ChartLineData01Icon,
  analytics: Analytics01Icon,
  wallet: Wallet01Icon,
  revenue: MoneyBag02Icon,
  calendar: Calendar03Icon,

  // grocery specific
  delivery: TruckDeliveryIcon,
  building: Building02Icon,
  mail: Mail01Icon,
  phone: Call02Icon,
  location: Location01Icon,
  image: Image01Icon,
  sun: Sun03Icon,
  moon: Moon02Icon,
};

type IconProps = Omit<ComponentProps<typeof HugeiconsIcon>, "icon"> & {
  icon: (typeof Icons)[keyof typeof Icons];
};

export function Icon({  strokeWidth = 2, ...rest }: IconProps) {
  return <HugeiconsIcon  strokeWidth={strokeWidth} {...rest} />;
}