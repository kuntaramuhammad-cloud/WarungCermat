import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Download,
  Leaf,
  Package,
  Plus,
  Printer,
  ReceiptText,
  ShoppingBasket,
  Store,
} from 'lucide-react';
import {
  ActivityLogItem,
  OrderItem,
  ShoppingItem,
  StockCategory,
  StockItem,
  SurplusListing,
  ViewId,
} from '../../types';
import { computeStockStatus, formatRupiah } from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';

interface LaporanViewProps {
  stock: StockItem[];
  shopping: ShoppingItem[];
  marketplace: SurplusListing[];
  orders: OrderItem[];
  activities: ActivityLogItem[];
  onRestokToBelanja: (item: StockItem) => void;
  onNavigate: (view: ViewId) => void;
  onNotify: (title: string, msg: string, tone?: 'emerald' | 'amber' | 'rose') => void;
}

type ReportPeriod = 'hari' | '7hari' | '30hari';

const PERIOD_SERIES: Record<
  ReportPeriod,
  {
    label: string;
    points: Array<{ label: string; masuk: number; keluar: number }>;
    savingsBase: number;
    rescuedBase: number;
  }
> = {
  hari: {
    label: 'Hari Ini',
    points: [
      { label: '06:00', masuk: 12, keluar: 4 },
      { label: '09:00', masuk: 4, keluar: 9 },
      { label: '12:00', masuk: 2, keluar: 8 },
      { label: '15:00', masuk: 5, keluar: 6 },
      { label: '18:00', masuk: 3, keluar: 7 },
      { label: '21:00', masuk: 0, keluar: 2 },
    ],
    savingsBase: 65000,
    rescuedBase: 14.5,
  },
  '7hari': {
    label: '7 Hari Terakhir',
    points: [
      { label: 'Sen', masuk: 18, keluar: 14 },
      { label: 'Sel', masuk: 22, keluar: 17 },
      { label: 'Rab', masuk: 15, keluar: 19 },
      { label: 'Kam', masuk: 26, keluar: 20 },
      { label: 'Jum', masuk: 24, keluar: 22 },
      { label: 'Sab', masuk: 30, keluar: 25 },
      { label: 'Min', masuk: 21, keluar: 18 },
    ],
    savingsBase: 410000,
    rescuedBase: 38.5,
  },
  '30hari': {
    label: '30 Hari Terakhir',
    points: [
      { label: 'Mgg 1', masuk: 112, keluar: 98 },
      { label: 'Mgg 2', masuk: 128, keluar: 114 },
      { label: 'Mgg 3', masuk: 119, keluar: 109 },
      { label: 'Mgg 4', masuk: 142, keluar: 126 },
    ],
    savingsBase: 1450000,
    rescuedBase: 148.5,
  },
};

export const LaporanView: React.FC<LaporanViewProps> = ({
  stock,
  shopping,
  marketplace,
  orders,
  activities,
  onRestokToBelanja,
  onNavigate,
  onNotify,
}) => {
  const [period, setPeriod] = useState<ReportPeriod>('7hari');
  const [selectedCat, setSelectedCat] = useState<'Semua' | StockCategory>('Semua');

  const periodConfig = PERIOD_SERIES[period];

  const analytics = useMemo(() => {
    const filteredStock =
      selectedCat === 'Semua' ? stock : stock.filter((s) => s.category === selectedCat);

    let aman = 0;
    let hampirHabis = 0;
    let habis = 0;
    let inventoryValue = 0;

    for (const item of filteredStock) {
      const st = computeStockStatus(item);
      if (st === 'Aman') aman++;
      else if (st === 'Hampir Habis') hampirHabis++;
      else habis++;
      inventoryValue += item.qty * item.price;
    }

    const lowAndEmptyItems = stock
      .filter((item) => {
        const st = computeStockStatus(item);
        return st === 'Hampir Habis' || st === 'Habis';
      })
      .sort((a, b) => a.qty - b.qty);

    // Stock history entries across all ingredients + live activity log
    const stockMovements = stock.flatMap((item) =>
      item.history.slice(0, 2).map((entry, idx) => {
        const isMasuk =
          entry.toLowerCase().includes('masuk') || entry.includes('+');
        return {
          id: `${item.id}-${idx}`,
          name: item.name,
          category: item.category,
          entry,
          type: isMasuk ? ('Masuk' as const) : ('Keluar / Update' as const),
        };
      })
    );

    // Shopping summary
    const shoppingTotal = shopping.reduce((acc, s) => acc + s.qty * s.estPrice, 0);
    const shoppingBought = shopping.filter((s) => s.bought);
    const shoppingPending = shopping.filter((s) => !s.bought);
    const shoppingBoughtRp = shoppingBought.reduce((acc, s) => acc + s.qty * s.estPrice, 0);
    const shoppingPendingRp = shoppingTotal - shoppingBoughtRp;

    // Surplus summary
    const pakanOffers = marketplace.filter((m) => m.category === 'Pakan Ternak');
    const komposOffers = marketplace.filter((m) => m.category === 'Bahan Kompos');
    const freeOffersCount = marketplace.filter((m) => m.isFree).length;

    // Order summary
    const orderStats = {
      total: orders.length,
      menunggu: orders.filter((o) => o.status === 'Menunggu').length,
      disetujui: orders.filter((o) => o.status === 'Disetujui').length,
      selesai: orders.filter((o) => o.status === 'Selesai').length,
      dibatalkan: orders.filter((o) => o.status === 'Dibatalkan').length,
      totalQty: orders
        .filter((o) => o.status !== 'Dibatalkan')
        .reduce((acc, o) => acc + o.qty, 0),
    };

    const totalMasukChart = periodConfig.points.reduce((a, p) => a + p.masuk, 0);
    const totalKeluarChart = periodConfig.points.reduce((a, p) => a + p.keluar, 0);
    const maxPoint = Math.max(
      1,
      ...periodConfig.points.flatMap((p) => [p.masuk, p.keluar])
    );

    const categoryBreakdown = (
      ['Bahan Pokok', 'Daging & Protein', 'Sayuran & Bumbu', 'Bahan Pelengkap'] as StockCategory[]
    ).map((cat) => {
      const items = stock.filter((s) => s.category === cat);
      const value = items.reduce((sum, i) => sum + i.qty * i.price, 0);
      return { cat, count: items.length, value };
    });

    return {
      totalItems: filteredStock.length,
      aman,
      hampirHabis,
      habis,
      inventoryValue,
      lowAndEmptyItems,
      stockMovements,
      shoppingTotal,
      shoppingBoughtCount: shoppingBought.length,
      shoppingPendingCount: shoppingPending.length,
      shoppingBoughtRp,
      shoppingPendingRp,
      pakanCount: pakanOffers.length,
      komposCount: komposOffers.length,
      freeOffersCount,
      orderStats,
      totalMasukChart,
      totalKeluarChart,
      maxPoint,
      categoryBreakdown,
    };
  }, [stock, shopping, marketplace, orders, selectedCat, periodConfig]);

  const handleDownloadCsv = () => {
    const headers = [
      'Nama Bahan',
      'Kategori',
      'Stok',
      'Stok Min',
      'Satuan',
      'Harga Satuan (Rp)',
      'Nilai Total (Rp)',
      'Tanggal Masuk',
      'Kedaluwarsa',
      'Kondisi',
      'Status',
    ];
    const rows = stock.map((s) => [
      `"${s.name}"`,
      `"${s.category}"`,
      s.qty,
      s.minQty,
      s.unit,
      s.price,
      Math.round(s.qty * s.price),
      s.dateIn,
      s.expiryDate || 'Tahan Lama',
      `"${s.condition}"`,
      `"${computeStockStatus(s)}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_WarungCermat_${period}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('CSV Diekspor', `Laporan periode ${periodConfig.label} tersimpan`, 'emerald');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header, Period Filter & Export */}
      <section className="glass-banner rounded-3xl p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
              Laporan Operasional · Mode Demo Lokal
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#122019] mt-0.5">
              Laporan Persediaan, Belanja, Surplus &amp; Pesanan
            </h2>
            <p className="text-xs text-[#345344] mt-1">
              Data simulasi contoh tersimpan lokal di perangkat Anda. Pilih periode untuk melihat
              pergerakan stok dan efisiensi.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 py-2 rounded-full bg-white/90 hover:bg-white border border-emerald-200 text-[#14532D] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#14532D] hover:bg-[#16A34A] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* Period Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-emerald-900/10">
          <div className="flex items-center gap-2 text-xs font-bold text-[#14532D]">
            <Calendar className="w-4 h-4 text-[#16A34A]" />
            <span>Filter Periode:</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-full border border-white">
            {(
              [
                { id: 'hari', label: 'Hari Ini' },
                { id: '7hari', label: '7 Hari Terakhir' },
                { id: '30hari', label: '30 Hari Terakhir' },
              ] as Array<{ id: ReportPeriod; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                  period === opt.id
                    ? 'bg-[#14532D] text-white shadow-xs'
                    : 'text-[#5a6e63] hover:text-[#122019]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 1. Ringkasan Persediaan + Grafik Stok Masuk & Keluar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Ringkasan Persediaan */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#14532D]">1. Ringkasan Persediaan</h3>
              <p className="text-xs text-[#5a6e63]">
                Nilai aset:{' '}
                <strong className="font-mono text-[#122019] tabular-nums">
                  {formatRupiah(analytics.inventoryValue)}
                </strong>
              </p>
            </div>
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value as 'Semua' | StockCategory)}
              aria-label="Filter kategori persediaan"
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#14532D] focus:outline-none"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Bahan Pokok">Bahan Pokok</option>
              <option value="Daging & Protein">Daging &amp; Protein</option>
              <option value="Sayuran & Bumbu">Sayuran &amp; Bumbu</option>
              <option value="Bahan Pelengkap">Bahan Pelengkap</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-emerald-50/90">
              <p className="text-[11px] font-bold text-emerald-800">Aman</p>
              <p className="text-xl font-extrabold text-[#14532D] font-mono tabular-nums mt-0.5">
                {analytics.aman}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50/90">
              <p className="text-[11px] font-bold text-amber-800">Hampir Habis</p>
              <p className="text-xl font-extrabold text-amber-800 font-mono tabular-nums mt-0.5">
                {analytics.hampirHabis}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-rose-50/90">
              <p className="text-[11px] font-bold text-rose-800">Habis</p>
              <p className="text-xl font-extrabold text-rose-700 font-mono tabular-nums mt-0.5">
                {analytics.habis}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {analytics.categoryBreakdown.map((row) => {
              const pct =
                analytics.inventoryValue > 0
                  ? Math.max(6, Math.round((row.value / analytics.inventoryValue) * 100))
                  : 0;
              return (
                <div key={row.cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#345344]">
                      {row.cat} ({row.count} bahan)
                    </span>
                    <span className="font-mono font-bold text-[#122019] tabular-nums">
                      {formatRupiah(row.value)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Grafik Stok Masuk vs Keluar sesuai Periode */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#14532D]">
                Grafik Stok Masuk vs Keluar ({periodConfig.label})
              </h3>
              <p className="text-xs text-[#5a6e63]">
                Masuk{' '}
                <strong className="font-mono text-[#16A34A] tabular-nums">
                  {analytics.totalMasukChart} kg
                </strong>{' '}
                · Keluar{' '}
                <strong className="font-mono text-amber-700 tabular-nums">
                  {analytics.totalKeluarChart} kg
                </strong>
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-[#14532D] tabular-nums">
              Hemat {formatRupiah(periodConfig.savingsBase)}
            </span>
          </div>

          <div
            className="grid gap-2.5 items-end h-44 pt-2 border-b border-slate-100 pb-2"
            style={{ gridTemplateColumns: `repeat(${periodConfig.points.length}, minmax(0, 1fr))` }}
          >
            {periodConfig.points.map((pt) => {
              const inH = Math.max(8, Math.round((pt.masuk / analytics.maxPoint) * 100));
              const outH = Math.max(8, Math.round((pt.keluar / analytics.maxPoint) * 100));
              return (
                <div key={pt.label} className="h-full flex flex-col items-center justify-end gap-1.5">
                  <div className="w-full flex-1 flex items-end justify-center gap-1">
                    <div
                      className="w-3 rounded-t-md bg-[#16A34A]"
                      style={{ height: `${inH}%` }}
                      title={`Masuk ${pt.masuk} kg`}
                    />
                    <div
                      className="w-3 rounded-t-md bg-amber-400"
                      style={{ height: `${outH}%` }}
                      title={`Keluar ${pt.keluar} kg`}
                    />
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-[#5a6e63]">
                    {pt.label}
                  </span>
                </div>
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
            <span className="font-mono font-bold text-[#16A34A] tabular-nums">
              {periodConfig.rescuedBase} kg terselamatkan
            </span>
          </div>
        </section>
      </div>

      {/* 2. Stok Hampir Habis & 3. Riwayat Stok Masuk & Keluar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stok Hampir Habis / Habis */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#14532D] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>2. Daftar Stok Hampir Habis &amp; Habis ({analytics.lowAndEmptyItems.length})</span>
              </h3>
              <p className="text-xs text-[#5a6e63]">Bahan yang harus segera dibelanjakan</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stok')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D] whitespace-nowrap"
            >
              Kelola Stok
            </button>
          </div>

          {analytics.lowAndEmptyItems.length === 0 ? (
            <p className="text-xs text-[#5a6e63] py-6 text-center">
              Seluruh stok saat ini dalam kondisi Aman.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
              {analytics.lowAndEmptyItems.map((item) => {
                const st = computeStockStatus(item);
                return (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-emerald-50">
                        <IngredientVisual name={item.name} img={item.img} categoryHint={item.category} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#122019] truncate">{item.name}</p>
                        <p className="text-[11px] font-mono text-[#5a6e63] tabular-nums truncate">
                          Sisa {item.qty} {item.unit} (Min {item.minQty}) ·{' '}
                          <span className={st === 'Habis' ? 'text-rose-600 font-bold' : 'text-amber-700 font-bold'}>
                            {st}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRestokToBelanja(item)}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-emerald-50 hover:bg-[#16A34A] text-[#14532D] hover:text-white text-[11px] font-bold flex items-center gap-1 shrink-0 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Belanja</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Riwayat Stok Masuk & Keluar */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#14532D]">
                3. Riwayat Stok Masuk &amp; Keluar
              </h3>
              <p className="text-xs text-[#5a6e63]">Log mutasi inventori terbaru ({periodConfig.label})</p>
            </div>
            <span className="text-xs font-mono font-bold text-[#16A34A] tabular-nums">
              {activities.length + analytics.stockMovements.length} Catatan
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                <div className="flex items-start gap-2 min-w-0">
                  {act.tone === 'emerald' || act.tone === 'sky' ? (
                    <ArrowDownLeft className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-[#122019] truncate">{act.title}</p>
                    <p className="text-[11px] text-[#5a6e63] truncate">{act.detail}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#5a6e63] shrink-0">{act.time}</span>
              </div>
            ))}
            {analytics.stockMovements.slice(0, 6).map((mv) => (
              <div key={mv.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                <div className="flex items-start gap-2 min-w-0">
                  <Package className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#122019] truncate">{mv.name}</p>
                    <p className="text-[11px] font-mono text-[#5a6e63] truncate">{mv.entry}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#345344] shrink-0">{mv.type}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Ringkasan Belanja, 5. Bahan Berlebih, 6. Pesanan */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Ringkasan Belanja */}
        <div className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#14532D] flex items-center gap-1.5">
              <ShoppingBasket className="w-4 h-4 text-[#d97706]" />
              <span>4. Ringkasan Belanja</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('belanja')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D]"
            >
              Buka
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Total Anggaran</span>
              <span className="font-mono font-extrabold text-[#122019] tabular-nums">
                {formatRupiah(analytics.shoppingTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Sudah Dibeli ({analytics.shoppingBoughtCount})</span>
              <span className="font-mono font-bold text-[#16A34A] tabular-nums">
                {formatRupiah(analytics.shoppingBoughtRp)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Belum Dibeli ({analytics.shoppingPendingCount})</span>
              <span className="font-mono font-bold text-amber-700 tabular-nums">
                {formatRupiah(analytics.shoppingPendingRp)}
              </span>
            </div>
          </div>
        </div>

        {/* Ringkasan Penawaran Bahan Berlebih */}
        <div className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#14532D] flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-[#16A34A]" />
              <span>5. Penawaran Surplus</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('surplus')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D]"
            >
              Buka
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Total Penawaran Aktif</span>
              <span className="font-mono font-extrabold text-[#122019] tabular-nums">
                {marketplace.length} Listing
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Kategori Pakan Ternak</span>
              <span className="font-mono font-bold text-[#14532D] tabular-nums">
                {analytics.pakanCount} Item
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5a6e63]">Kategori Bahan Kompos</span>
              <span className="font-mono font-bold text-[#14532D] tabular-nums">
                {analytics.komposCount} Item ({analytics.freeOffersCount} Gratis)
              </span>
            </div>
          </div>
        </div>

        {/* Ringkasan Pesanan */}
        <div className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#14532D] flex items-center gap-1.5">
              <ReceiptText className="w-4 h-4 text-[#0284c7]" />
              <span>6. Ringkasan Pesanan</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('pesanan')}
              className="text-xs font-bold text-[#16A34A] hover:text-[#14532D]"
            >
              Buka
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-amber-50/80 px-2.5 py-2 flex justify-between">
              <span className="text-amber-800 font-semibold">Menunggu</span>
              <span className="font-mono font-extrabold text-amber-900 tabular-nums">
                {analytics.orderStats.menunggu}
              </span>
            </div>
            <div className="rounded-xl bg-sky-50/80 px-2.5 py-2 flex justify-between">
              <span className="text-sky-800 font-semibold">Disetujui</span>
              <span className="font-mono font-extrabold text-sky-900 tabular-nums">
                {analytics.orderStats.disetujui}
              </span>
            </div>
            <div className="rounded-xl bg-emerald-50/80 px-2.5 py-2 flex justify-between">
              <span className="text-emerald-800 font-semibold">Selesai</span>
              <span className="font-mono font-extrabold text-[#14532D] tabular-nums">
                {analytics.orderStats.selesai}
              </span>
            </div>
            <div className="rounded-xl bg-rose-50/80 px-2.5 py-2 flex justify-between">
              <span className="text-rose-800 font-semibold">Dibatalkan</span>
              <span className="font-mono font-extrabold text-rose-700 tabular-nums">
                {analytics.orderStats.dibatalkan}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Local Demo Notice */}
      <footer className="glass-card rounded-2xl p-3.5 flex items-center gap-2.5 text-[11px] text-[#5a6e63]">
        <Store className="w-4 h-4 text-[#16A34A] shrink-0" />
        <span>
          <strong>Catatan DEMO:</strong> Seluruh angka awal pada laporan merupakan data simulasi UMKM
          contoh dan tersimpan secara lokal di browser perangkat ini (tanpa database online).
        </span>
      </footer>
    </div>
  );
};
