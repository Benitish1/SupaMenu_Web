export interface User {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  avatar: string;
}

export interface Restaurant {
  _id: string;
  name: string;
  slug: string;
  type: string;
  cuisine: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  openTime: string;
  closeTime: string;
  coverImage: string;
  priceLevel: number;
  tables: number;
  acceptingOrders: boolean;
  offersDelivery: boolean;
  rating: number;
  menuCount?: number;
  minPrice?: number;
}

export interface MenuItem {
  _id: string;
  restaurant: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  featured: boolean;
  prepMinutes: number;
  tags: string[];
}

export type OrderStatus = "pending" | "preparing" | "ready" | "completed" | "cancelled";
export type OrderType = "dine-in" | "takeaway" | "delivery";
export type PaymentMethod = "cash" | "momo" | "card";

export interface OrderLine {
  item: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  _id: string;
  code: string;
  customer: { name: string; phone: string };
  type: OrderType;
  table: string;
  address: string;
  items: OrderLine[];
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paid: boolean;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface Overview {
  today: { revenue: number; orders: number; avgOrder: number };
  yesterday: { revenue: number; orders: number };
  period: { days: number; revenue: number; orders: number; avgOrder: number };
  active: number;
  menuCount: number;
  series: { date: string; revenue: number; orders: number }[];
  topItems: { name: string; qty: number; revenue: number }[];
  byType: Partial<Record<OrderType, number>>;
  byStatus: Partial<Record<OrderStatus, number>>;
  recent: Order[];
}

export interface Customer {
  phone: string;
  name: string;
  orders: number;
  spent: number;
  lastOrder: string;
  firstOrder: string;
  types: OrderType[];
}
