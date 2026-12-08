export type ViewId =
  | 'dashboard'
  | 'stok'
  | 'belanja'
  | 'surplus'
  | 'marketplace'
  | 'pesanan'
  | 'qr-verifikasi'
  | 'laporan'
  | 'profil'
  | 'onboarding'
  | 'login'
  | 'role';

export type UserRole = 'umkm' | 'pembeli';

export type StockCategory =
  | 'Bahan Pokok'
  | 'Daging & Protein'
  | 'Sayuran & Bumbu'
  | 'Bahan Pelengkap';

export type StockStatus = 'Aman' | 'Hampir Habis' | 'Habis';

export interface StockItem {
  id: string;
  name: string;
  category: StockCategory;
  qty: number;
  minQty: number;
  unit: string;
  price: number;
  dateIn: string;
  expiryDate: string | null;
  expDays: number;
  condition: 'Segar' | 'Layak Pakai' | 'Perlu Segera Diolah';
  img?: string;
  history: string[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  estPrice: number;
  bought: boolean;
  tag?: string;
  vendor?: string;
  img?: string;
}

export type SurplusCategory = 'Pakan Ternak' | 'Bahan Kompos';

export type SurplusCondition =
  | 'Layak Pakan Ternak (Segar / Bersih)'
  | 'Layak Bahan Kompos (Organik Terpilah)'
  | 'Rusak / Berjamur / Tercemar';

export interface SurplusListing {
  id: string;
  name: string;
  seller: string;
  sellerContact: string;
  location: string;
  distanceKm: string;
  qty: number;
  unit: string;
  price: number;
  normalPrice: number;
  isFree: boolean;
  condition: SurplusCondition;
  safetyVerified: boolean;
  safetyChecks: string[];
  expText: string;
  pickupWindow: string;
  category: SurplusCategory;
  img?: string;
  desc: string;
}

export type OrderStatus = 'Menunggu' | 'Disetujui' | 'Selesai' | 'Dibatalkan';

export interface OrderItem {
  id: string;
  product: string;
  categoryLabel: SurplusCategory;
  seller: string;
  buyer: string;
  buyerRoleLabel: 'Peternak' | 'Pengolah Kompos';
  buyerVerified?: boolean;
  qty: number;
  unit: string;
  total: number;
  isFreeMitra?: boolean;
  status: OrderStatus;
  orderDate: string;
  time: string;
  pickupLocation: string;
  driverName: string;
  driverVehicle: string;
  qrCode: string;
  img?: string;
  direction: 'masuk' | 'keluar';
}

export interface ActivityLogItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
}

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  tone: 'rose' | 'amber' | 'emerald';
  target: ViewId;
}

export interface UserProfile {
  name: string;
  warung: string;
  businessType: string;
  location: string;
  partnerId: string;
  phone: string;
  email: string;
}

export interface AppSettings {
  notifKritis: boolean;
  notifExp: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  tone: 'emerald' | 'amber' | 'rose';
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmText?: string;
  tone?: 'emerald' | 'rose';
  onConfirm: () => void;
}
