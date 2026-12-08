import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Home,
  LayoutGrid,
  Leaf,
  Menu,
  Package,
  ReceiptText,
  ShoppingBasket,
  Store,
  User,
} from 'lucide-react';
import { UserProfile, UserRole, ViewId } from '../types';
import { APP_IMAGES } from '../data/initialData';
import { SafeImage } from './SafeImage';
import { ModalSheet } from './ToastAndModals';

interface AppShellProps {
  currentView: ViewId;
  role: UserRole;
  user: UserProfile;
  notifCount: number;
  shoppingPendingCount: number;
  ordersPendingCount: number;
  surplusCount: number;
  onNavigate: (view: ViewId, pushHistory?: boolean) => void;
  onBack: () => void;
  onOpenNotifications: () => void;
  onSwitchRole: () => void;
  children: React.ReactNode;
}

const VIEW_META: Record<ViewId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Beranda Warung',
    subtitle: 'Kelola Stok Lebih Cermat, Kurangi Bahan Terbuang.',
  },
  stok: { title: 'Kelola Stok Bahan', subtitle: '25 Bahan Pangan UMKM & Status Real-Time' },
  belanja: { title: 'Rencana Belanja', subtitle: 'Estimasi Anggaran & Realisasi Belanja' },
  surplus: { title: 'Bahan Berlebih', subtitle: 'Uji Kelayakan Pakan Ternak & Bahan Kompos' },
  marketplace: {
    title: 'Marketplace Bahan Berlebih',
    subtitle: 'Menghubungkan UMKM dengan Peternak & Pengolah Kompos',
  },
  pesanan: { title: 'Kelola Pesanan', subtitle: 'Persetujuan, Status & Serah Terima QR' },
  'qr-verifikasi': { title: 'Verifikasi Serah Terima', subtitle: 'Bukti QR & Checklist Mitra' },
  laporan: { title: 'Laporan & Analitik', subtitle: 'Ringkasan Stok, Penghematan & Rasio Limbah' },
  profil: { title: 'Profil UMKM & Pengaturan', subtitle: 'Identitas Warung & Preferensi Sistem' },
  onboarding: { title: 'WarungCermat', subtitle: 'Kelola Stok Lebih Cermat, Kurangi Bahan Terbuang.' },
  login: { title: 'Masuk Akun', subtitle: 'WarungCermat' },
  role: { title: 'Pilih Peran', subtitle: 'UMKM atau Peternak / Pengolah Kompos' },
};

export const AppShell: React.FC<AppShellProps> = ({
  currentView,
  role,
  user,
  notifCount,
  shoppingPendingCount,
  ordersPendingCount,
  surplusCount,
  onNavigate,
  onBack,
  onOpenNotifications,
  onSwitchRole,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (['onboarding', 'login', 'role'].includes(currentView)) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    );
  }

  const isHome =
    (role === 'umkm' && currentView === 'dashboard') ||
    (role === 'pembeli' && currentView === 'marketplace');

  const meta = VIEW_META[currentView] || VIEW_META.dashboard;

  const railLinks: Array<{
    id: ViewId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    umkmOnly?: boolean;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, umkmOnly: true },
    { id: 'stok', label: 'Kelola Stok', icon: Package, umkmOnly: true },
    {
      id: 'belanja',
      label: 'Rencana Belanja',
      icon: ShoppingBasket,
      badge: shoppingPendingCount,
      umkmOnly: true,
    },
    { id: 'surplus', label: 'Bahan Berlebih', icon: Leaf, badge: surplusCount, umkmOnly: true },
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'pesanan', label: 'Kelola Pesanan', icon: ReceiptText, badge: ordersPendingCount },
    { id: 'laporan', label: 'Laporan', icon: BarChart3, umkmOnly: true },
    { id: 'profil', label: 'Profil UMKM', icon: User },
  ];

  const visibleRailLinks = railLinks.filter((l) => (role === 'umkm' ? true : !l.umkmOnly));

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white/75 backdrop-blur-xl border-r border-white/90 px-4 py-6 justify-between z-30">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => onNavigate(role === 'umkm' ? 'dashboard' : 'marketplace', false)}
            className="w-full flex items-center gap-3 px-2 py-1 text-left rounded-2xl hover:bg-emerald-50/70 transition-colors"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shadow-sm shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-base font-extrabold text-[#14532D] tracking-tight whitespace-nowrap">
                WarungCermat
              </span>
              <span className="block text-[10px] font-medium text-[#5a6e63] leading-tight line-clamp-2">
                Kelola Stok Lebih Cermat, Kurangi Bahan Terbuang.
              </span>
            </div>
          </button>

          <nav className="flex flex-col gap-1" aria-label="Navigasi Utama">
            {visibleRailLinks.map((item) => {
              const Icon = item.icon;
              const active =
                currentView === item.id ||
                (currentView === 'qr-verifikasi' && item.id === 'pesanan');

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 text-sm transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white font-bold shadow-sm'
                      : 'text-[#345344] hover:bg-emerald-50/80 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-emerald-900/10">
          <button
            type="button"
            onClick={() => onNavigate('profil')}
            className="w-full p-2.5 rounded-2xl bg-white/80 border border-white flex items-center gap-3 text-left hover:bg-white transition-colors"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 ring-2 ring-emerald-500/20">
              <SafeImage src={APP_IMAGES.buSri} alt={user.name} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#122019] truncate">{user.name}</p>
              <p className="text-[11px] text-[#5a6e63] truncate">{user.location}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={onSwitchRole}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold transition-colors whitespace-nowrap"
          >
            Ganti Peran ({role === 'umkm' ? 'UMKM' : 'Pembeli'})
          </button>
          <p className="text-[10px] text-center font-medium text-[#5a6e63]">
            Mode DEMO · Penyimpanan Lokal Perangkat
          </p>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Sticky Header (Mobile & Desktop Context Bar) */}
        <header className="sticky top-0 z-30 bg-[#F4FAF6]/88 backdrop-blur-md border-b border-white/70">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            {isHome ? (
              <button
                type="button"
                onClick={() => onNavigate(role === 'umkm' ? 'dashboard' : 'marketplace', false)}
                className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-emerald-600 rounded-xl"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-emerald-500/25 shrink-0 lg:hidden">
                  <SafeImage src={APP_IMAGES.buSri} alt={user.name} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#14532D]">
                    <Leaf className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span className="truncate">
                      WarungCermat · {role === 'umkm' ? 'UMKM' : 'Pembeli'}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[#122019] truncate leading-tight">
                    {role === 'umkm' ? user.warung : user.location}
                  </p>
                </div>
              </button>
            ) : (
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={
                    currentView === 'qr-verifikasi'
                      ? 'Kembali ke Manajemen Pesanan'
                      : 'Kembali'
                  }
                  className="w-10 h-10 rounded-full bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#122019] hover:bg-white active:scale-95 transition-all shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base font-extrabold text-[#14532D] truncate leading-tight">
                    {meta.title}
                  </h1>
                  <p className="text-[11px] text-[#5a6e63] font-medium truncate">
                    {meta.subtitle}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {!isHome && (
                <button
                  type="button"
                  onClick={() => onNavigate(role === 'umkm' ? 'dashboard' : 'marketplace')}
                  className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold border border-emerald-200/70 transition-colors whitespace-nowrap shrink-0"
                >
                  <Home className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Beranda</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Notifikasi"
                className="relative w-10 h-10 rounded-full bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#122019] hover:bg-white active:scale-95 transition-all shrink-0"
              >
                <Bell className="w-5 h-5" />
                {notifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E0B] text-white text-[10px] font-bold font-mono flex items-center justify-center ring-2 ring-white">
                    {notifCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-28 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Floating Glass Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 pb-safe pointer-events-none lg:hidden"
        aria-label="Navigasi Bawah"
      >
        <div className="px-4 mb-3 pointer-events-auto max-w-md mx-auto">
          <div className="h-16 px-2 rounded-full glass-nav shadow-[0_12px_36px_-6px_rgba(20,83,45,0.16)] flex items-center justify-between">
            {role === 'umkm' ? (
              <>
                <a
                  href="#beranda"
                  aria-label="Beranda"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('dashboard');
                  }}
                  className={`flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'dashboard'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <Home className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Beranda</span>
                </a>

                <a
                  href="#stok"
                  aria-label="Stok"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('stok');
                  }}
                  className={`flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'stok'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <LayoutGrid className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Stok</span>
                </a>

                <div className="flex items-center justify-center -mt-3 px-1">
                  <button
                    type="button"
                    aria-label="Belanja & Keranjang"
                    onClick={() => onNavigate('belanja')}
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 border-2 border-white ${
                      currentView === 'belanja'
                        ? 'bg-[#14532D] text-white'
                        : 'bg-[#16A34A] text-white hover:bg-[#14532D]'
                    }`}
                  >
                    <ShoppingBasket className="w-5 h-5" />
                    {shoppingPendingCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F59E0B] rounded-full text-[9px] font-extrabold text-white flex items-center justify-center ring-2 ring-white font-mono">
                        {shoppingPendingCount}
                      </span>
                    )}
                  </button>
                </div>

                <a
                  href="#pesanan"
                  aria-label="Pesanan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('pesanan');
                  }}
                  className={`relative flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'pesanan' || currentView === 'qr-verifikasi'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <ReceiptText className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Pesanan</span>
                  {ordersPendingCount > 0 && (
                    <span className="absolute top-1.5 right-4 w-4 h-4 bg-[#F59E0B] rounded-full text-[9px] font-extrabold text-white flex items-center justify-center ring-2 ring-white font-mono">
                      {ordersPendingCount}
                    </span>
                  )}
                </a>

                <button
                  type="button"
                  aria-label="Menu Lengkap"
                  onClick={() => setMobileMenuOpen(true)}
                  className={`flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    ['surplus', 'marketplace', 'laporan', 'profil'].includes(currentView)
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <Menu className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Menu</span>
                </button>
              </>
            ) : (
              <>
                <a
                  href="#pasar"
                  aria-label="Pasar"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('marketplace');
                  }}
                  className={`flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'marketplace'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <Store className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Marketplace</span>
                </a>

                <a
                  href="#pesanan"
                  aria-label="Pesanan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('pesanan');
                  }}
                  className={`relative flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'pesanan' || currentView === 'qr-verifikasi'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <ReceiptText className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Pesanan</span>
                  {ordersPendingCount > 0 && (
                    <span className="absolute top-1.5 right-8 w-4 h-4 bg-[#F59E0B] rounded-full text-[9px] font-extrabold text-white flex items-center justify-center ring-2 ring-white font-mono">
                      {ordersPendingCount}
                    </span>
                  )}
                </a>

                <a
                  href="#profil"
                  aria-label="Profil"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('profil');
                  }}
                  className={`flex flex-col items-center justify-center flex-1 min-h-[44px] transition-colors ${
                    currentView === 'profil'
                      ? 'text-[#16A34A] font-bold'
                      : 'text-slate-500 hover:text-[#122019]'
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 whitespace-nowrap">Profil</span>
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile All-Modules Drawer */}
      <ModalSheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Navigasi Lengkap WarungCermat"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {visibleRailLinks.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.id);
                  }}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'bg-emerald-50/70 hover:bg-emerald-100 text-[#14532D]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchRole();
            }}
            className="w-full min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#122019] text-xs font-bold"
          >
            Ganti Peran ({role === 'umkm' ? 'UMKM' : 'Pembeli'})
          </button>
          <p className="text-[10px] text-center text-[#5a6e63]">
            Mode DEMO · Data tersimpan lokal di browser perangkat Anda
          </p>
        </div>
      </ModalSheet>
    </div>
  );
};
