// Sample data copied from the HTML prototype. Replace with API calls later.

// Change these to match the paths in your routes folder.
export const ROUTES = {
  profile: '/profile',
  orders: '/orders',
  measurements: '/measurement',
  wishlist: '/wishlist',
  checkout: '/checkout',
  products: '/product',
  login: '/login',
};

export const BRAND = '#7D5A50';

export type Order = {
  id: string;
  status: string;
  items: string;
  total: number;
  date: string;
  progress?: number; // only for orders still in production
};

export const ORDERS: Order[] = [
  { id: 'FK-2026-00847', status: 'Stitching', items: 'Blazer, Kurta, Shirt', total: 19900, date: 'Jan 28, 2026', progress: 50 },
  { id: 'FK-2025-00612', status: 'Delivered', items: 'Formal Suit × 1', total: 14500, date: 'Nov 14, 2025' },
  { id: 'FK-2025-00489', status: 'Delivered', items: 'Linen Shirts × 3', total: 10800, date: 'Sep 03, 2025' },
  { id: 'FK-2025-00301', status: 'Delivered', items: 'Chino Trousers × 2', total: 8400, date: 'Jul 18, 2025' },
];

export const WISHLIST = [
  { id: 'slim-fit-wool-blazer', name: 'Slim Fit Wool Blazer', price: 7500 },
  { id: 'traditional-silk-kurta', name: 'Traditional Silk Kurta', price: 4400 },
  { id: 'embroidered-kurta', name: 'Embroidered Kurta', price: 6200 },
];

export const STATS = { activeOrders: 3, completed: 12, measurements: 4, wishlist: 7 };

export const npr = (n: number) => `NPR ${n.toLocaleString('en-US')}`;