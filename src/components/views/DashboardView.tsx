import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Leaf,
  Package,
  PackageX,
  Plus,
  ReceiptText,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  Store,
} from 'lucide-react';
import {
  ActivityLogItem,
  OrderItem,
  ShoppingItem,
  StockItem,
  SurplusListing,
  UserProfile,
  ViewId,
} from '../../types';
import {
  APP_IMAGES,
  computeStockStatus,
  formatRupiah,
  isExpiringSoon,
} from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';
import { SafeImage } from '../SafeImage';

interface DashboardViewProps {
  user: UserProfile;
  stock: StockItem[];
  shopping: ShoppingItem[];
  marketplace: SurplusListing[];
  orders: OrderItem[];
  activities: ActivityLogItem[];
  notifCount: number;
  onNavigate: (view: ViewId) => void;
  onSearchStock: (query: string) => void;
  onQuickRestok: (item: StockItem) => void;
  onOpenNotifications: () => void;
}

const FLOW_CHART_DATA = [
  { day: 'Sen', masuk: 18, keluar: 14 },
  { day: 'Sel', masuk: 22, keluar: 17 },
  { day: 'Rab', masuk: 15, keluar: 19 },
  { day: 'Kam', masuk: 26, keluar: 20 },
  { day: 'Jum', masuk: 24, keluar: 22 },
  { day: 'Sab', masuk: 30, keluar: 25 },
  { day: 'Min', masuk: 21, keluar: 18 },
];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  stock,
  shopping,
  marketplace,
  orders,
  activities,
  notifCount,
  onNavigate,
  onSearchStock,
  onQuickRestok,
  onOpenNotifications,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [selectedDayIdx, setSelectedDayIdx] = useState(5);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return 'Hari Ini';
    }
  }, []);

  const stats = useMemo(() => {
    let almostOut = 0;
    let out = 0;
    let expSoon = 0;
    for (const s of stock) {
      const st = computeStockStatus(s);
      if (st === 'Habis') out++;
      else if (st === 'Hampir Habis') almostOut++;
      if (isExpiringSoon(s)) expSoon++;
    }
    const pendingShopping = shopping.filter((b) => !b.bought).length;
    const pendingOrders = orders.filter((o) => o.status === 'Menunggu').length;
    return {
      totalJenis: stock.length,
      almostOut,
      out,
      expSoon,
      shoppingCount: shopping.length,
      pendingShopping,
      surplusCount: marketplace.length,
      ordersCount: orders.length,
      pendingOrders,
    };
  }, [stock, shopping, marketplace, orders]);

  const minStockWarnings = useMemo(
    () =>
      stock
        .filter((s) => {
          const st = computeStockStatus(s);
          return st === 'Habis' || st === 'Hampir Habis';
        })
        .sort((a, b) => a.qty - b.qty)
        .slice(0, 5),
    [stock]
  );

  const activeDay = FLOW_CHART_DATA[selectedDayIdx] || FLOW_CHART_DATA[5];
  const maxChartVal = 32;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchStock(searchInput.trim());
    onNavigate('stok');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Greeting, Date & Notification Bar */}
      <section className="glass-banner rounded-3xl p-5 sm:p-6 shadow-[0_10px_28px_-6px_rgba(20,83,45,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#345344]">
            <span className="inline-flex items-center gap-1.5 text-[#14532D] font-bold">
              <CalendarDays className="w-4 h-4 text-[#16A34A]" />
              <span>{formattedDate}</span>
            </span>
            <span className="text-emerald-900/30">·</span>
            <span className="text-[#14532D] truncate">{user.warung}</span>
            <span className="text-emerald-900/30">·</span>
            <span className="text-[11px] font-bold text-[#16A34A]">Mode DEMO (Lokal)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#14532D] leading-tight">
            {getTimeGreeting()}, {user.name}
          </h2>
          <p className="text-xs sm:text-sm text-[#345344] font-medium">
            Kelola Stok Lebih Cermat, Kurangi Bahan Terbuang.{' '}
            <span className="font-mono font-bold text-[#14532D] tabular-nums">
              {stats.almostOut + stats.out}
            </span>{' '}
            bahan butuh restok &amp;{' '}
            <span className="font-mono font-bold text-amber-800 tabular-nums">
              {stats.expSoon}
            </span>{' '}
            bahan mendekati batas pakai.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            className="min-h-[44px] px-4 py-2.5 rounded-full bg-white/90 hover:bg-white border border-emerald-200/80 text-[#14532D] text-xs font-bold flex items-center gap-2 shadow-xs transition-all whitespace-nowrap shrink-0"
          >
            <Bell className="w-4 h-4 text-[#F59E0B]" />
            <span>Notifikasi ({notifCount})</span>
          </button>
          <div className="hidden sm:block w-16 h-16 rounded-2xl overflow-hidden bg-white/70 p-1 shadow-xs shrink-0">
            <SafeImage
              src={APP_IMAGES.basket}
              alt="WarungCermat"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
        </div>
      </section>

      {/* Search Bar & Filter */}
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5">
        <div className="flex-1 flex items-center h-12 bg-white/90 backdrop-blur-md rounded-full px-4 shadow-xs border border-white">
          <Search className="w-5 h-5 text-slate-400 mr-2.5 shrink-0" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari dari 25 bahan pangan UMKM (beras, ayam, cabai, kecap...)"
            aria-label="Cari bahan dapur"
            className="w-full bg-transparent border-0 p-0 text-sm text-[#122019] placeholder:text-slate-400 font-medium focus:outline-none focus:ring-0"
          />
        </div>
        <button
          type="button"
          onClick={() => onNavigate('stok')}
          aria-label="Buka Kelola Stok"
          className="h-12 px-4 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold flex items-center gap-2 shadow-sm active:scale-95 transition-all whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filter Stok</span>
        </button>
      </form>

      {/* 6 Core SaaS Metric Cards */}
      <section aria-label="Metrik Utama Dapur" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('stok')}
          className="glass-card rounded-2xl p-4 text-left hover:bg-white transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#5a6e63]">Total Jenis Bahan</span>
            <Package className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-2xl font-extrabold text-[#122019] font-mono tabular-nums">
            {stats.totalJenis}
          </p>
          <p className="text-[11px] text-[#5a6e63] mt-0.5">4 Kategori</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('stok')}
          className="rounded-2xl p-4 bg-amber-50/90 border border-amber-200/70 text-left hover:bg-amber-50 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-amber-800">Hampir Habis</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-amber-800 font-mono tabular-nums">
            {stats.almostOut}
          </p>
          <p className="text-[11px] text-amber-700 mt-0.5">Perlu restok</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('stok')}
          className="rounded-2xl p-4 bg-rose-50/90 border border-rose-200/70 text-left hover:bg-rose-50 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-rose-800">Stok Habis</span>
            <PackageX className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-rose-700 font-mono tabular-nums">
            {stats.out}
          </p>
          <p className="text-[11px] text-rose-600 mt-0.5">Kosong di dapur</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('belanja')}
          className="glass-card rounded-2xl p-4 text-left hover:bg-white transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#5a6e63]">Rencana Belanja</span>
            <ShoppingBasket className="w-4 h-4 text-[#d97706]" />
          </div>
          <p className="text-2xl font-extrabold text-[#122019] font-mono tabular-nums">
            {stats.shoppingCount}
          </p>
          <p className="text-[11px] text-amber-700 font-semibold mt-0.5 font-mono tabular-nums">
            {stats.pendingShopping} belum dibeli
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('surplus')}
          className="glass-card rounded-2xl p-4 text-left hover:bg-white transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#5a6e63]">Bahan Berlebih</span>
            <Leaf className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-2xl font-extrabold text-[#14532D] font-mono tabular-nums">
            {stats.surplusCount}
          </p>
          <p className="text-[11px] text-[#16A34A] font-semibold mt-0.5">Aktif di pasar</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pesanan')}
          className="glass-card rounded-2xl p-4 text-left hover:bg-white transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#5a6e63]">Total Pesanan</span>
            <ReceiptText className="w-4 h-4 text-[#0284c7]" />
          </div>
          <p className="text-2xl font-extrabold text-[#122019] font-mono tabular-nums">
            {stats.ordersCount}
          </p>
          <p className="text-[11px] text-sky-700 font-semibold mt-0.5 font-mono tabular-nums">
            {stats.pendingOrders} menunggu
          </p>
        </button>
      </section>

      {/* Quick Access Buttons */}
      <section className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-[#14532D]">Akses Cepat Operasional</h3>
          <span className="text-[11px] font-medium text-[#5a6e63]">Semua modul WarungCermat</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {[
            { id: 'stok' as ViewId, label: 'Kelola Stok', icon: Package, tone: 'bg-emerald-50 text-[#16A34A]' },
            { id: 'belanja' as ViewId, label: 'Rencana Belanja', icon: ShoppingBasket, tone: 'bg-amber-50 text-amber-700' },
            { id: 'surplus' as ViewId, label: 'Bahan Berlebih', icon: Leaf, tone: 'bg-lime-50 text-lime-700' },
            { id: 'marketplace' as ViewId, label: 'Marketplace', icon: Store, tone: 'bg-sky-50 text-sky-700' },
            { id: 'pesanan' as ViewId, label: 'Kelola Pesanan', icon: ReceiptText, tone: 'bg-indigo-50 text-indigo-700' },
            { id: 'laporan' as ViewId, label: 'Laporan', icon: BarChart3, tone: 'bg-teal-50 text-teal-700' },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onNavigate(btn.id)}
                className="min-h-[72px] p-3 rounded-2xl bg-white/80 hover:bg-white border border-slate-100 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${btn.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-[#122019] text-center whitespace-nowrap">
                  {btn.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Middle Split: Grafik Stok Masuk & Keluar + Peringatan Stok Minimum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grafik Stok Masuk & Keluar */}
        <section className="lg:col-span-7 glass-card rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#14532D]">
                Grafik Stok Masuk &amp; Keluar
              </h3>
              <p className="text-xs text-[#5a6e63]">
                Pergerakan bahan dapur 7 hari terakhir (kg / satuan setara)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('laporan')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D] whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <span>Laporan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-emerald-50/80 p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#345344]">Stok Masuk ({activeDay.day})</p>
                <p className="text-base font-extrabold text-[#14532D] font-mono tabular-nums">
                  +{activeDay.masuk} kg
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50/80 p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-amber-900">Stok Keluar ({activeDay.day})</p>
                <p className="text-base font-extrabold text-amber-900 font-mono tabular-nums">
                  -{activeDay.keluar} kg
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-40 pt-2 border-b border-slate-100 pb-2">
            {FLOW_CHART_DATA.map((row, idx) => {
              const isSelected = idx === selectedDayIdx;
              const inH = Math.min(100, Math.round((row.masuk / maxChartVal) * 100));
              const outH = Math.min(100, Math.round((row.keluar / maxChartVal) * 100));
              return (
                <button
                  key={row.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`h-full flex flex-col items-center justify-end gap-1.5 rounded-xl p-1 transition-colors ${
                    isSelected ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-full flex-1 flex items-end justify-center gap-1 px-0.5">
                    <div
                      className="w-2.5 sm:w-3 rounded-t-md bg-[#16A34A] transition-all"
                      style={{ height: `${inH}%` }}
                      title={`Masuk ${row.masuk} kg`}
                    />
                    <div
                      className="w-2.5 sm:w-3 rounded-t-md bg-amber-400 transition-all"
                      style={{ height: `${outH}%` }}
                      title={`Keluar ${row.keluar} kg`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-mono ${
                      isSelected ? 'font-extrabold text-[#14532D]' : 'font-medium text-[#5a6e63]'
                    }`}
                  >
                    {row.day}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#5a6e63]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#16A34A]" />
                Stok Masuk
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
                Stok Keluar
              </span>
            </div>
            <span className="font-mono font-bold text-[#14532D] tabular-nums">
              Total Pekan: 156 kg Masuk · 135 kg Keluar
            </span>
          </div>
        </section>

        {/* Peringatan Stok Minimum */}
        <section className="lg:col-span-5 glass-card rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#14532D]">
                Peringatan Stok Minimum
              </h3>
              <p className="text-xs text-[#5a6e63]">Bahan di bawah batas aman dapur</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stok')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D] whitespace-nowrap"
            >
              Semua
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {minStockWarnings.length === 0 ? (
              <p className="text-xs text-[#5a6e63] py-6 text-center">
                Seluruh stok bahan saat ini dalam batas aman.
              </p>
            ) : (
              minStockWarnings.map((item) => {
                const st = computeStockStatus(item);
                const isOut = st === 'Habis';
                return (
                  <div
                    key={item.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-emerald-50">
                        <IngredientVisual
                          name={item.name}
                          img={item.img}
                          categoryHint={item.category}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm font-extrabold text-[#122019] truncate">
                            {item.name}
                          </p>
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              isOut ? 'text-rose-600' : 'text-amber-700'
                            }`}
                          >
                            {st}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5a6e63] font-mono tabular-nums truncate">
                          Sisa {item.qty} {item.unit} (Min {item.minQty}) · {formatRupiah(item.price)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickRestok(item)}
                      className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Belanja</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Aktivitas Terbaru */}
      <section className="glass-card rounded-3xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#14532D]">Aktivitas Terbaru</h3>
            <p className="text-xs text-[#5a6e63]">
              Catatan pergerakan stok, rencana belanja, penawaran surplus &amp; pesanan
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('laporan')}
            className="text-xs font-bold text-[#16A34A] hover:text-[#14532D] whitespace-nowrap"
          >
            Lihat Laporan
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {activities.slice(0, 6).map((act) => {
            const dotTone =
              act.tone === 'rose'
                ? 'bg-rose-500'
                : act.tone === 'amber'
                  ? 'bg-amber-500'
                  : act.tone === 'sky'
                    ? 'bg-sky-500'
                    : 'bg-[#16A34A]';
            return (
              <div
                key={act.id}
                className="rounded-2xl bg-slate-50/90 px-3.5 py-3 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotTone}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#122019] truncate">{act.title}</p>
                    <p className="text-[11px] text-[#5a6e63] truncate">{act.detail}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-semibold text-[#5a6e63] whitespace-nowrap shrink-0">
                  {act.time}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
