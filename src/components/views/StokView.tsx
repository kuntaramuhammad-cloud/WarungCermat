import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  History,
  LayoutGrid,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBasket,
  Store,
  Table2,
  Trash2,
} from 'lucide-react';
import { StockCategory, StockItem, StockStatus } from '../../types';
import { computeStockStatus, formatRupiah, isExpiringSoon } from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';
import { ModalSheet } from '../ToastAndModals';

interface StokViewProps {
  stock: StockItem[];
  initialSearch: string;
  onAddStock: (item: Omit<StockItem, 'id' | 'history'>) => void;
  onUpdateStock: (item: StockItem) => void;
  onDeleteStock: (id: string) => void;
  onAdjustQty: (id: string, delta: number) => void;
  onRestokToBelanja: (item: StockItem) => void;
  onPublishSurplus: (item: StockItem) => void;
}

const CATEGORIES: Array<'Semua' | StockCategory> = [
  'Semua',
  'Bahan Pokok',
  'Daging & Protein',
  'Sayuran & Bumbu',
  'Bahan Pelengkap',
];

const STATUSES: Array<'Semua Status' | StockStatus> = [
  'Semua Status',
  'Aman',
  'Hampir Habis',
  'Habis',
];

export const StokView: React.FC<StokViewProps> = ({
  stock,
  initialSearch,
  onAddStock,
  onUpdateStock,
  onDeleteStock,
  onAdjustQty,
  onRestokToBelanja,
  onPublishSurplus,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState<'Semua' | StockCategory>('Semua');
  const [activeStatus, setActiveStatus] = useState<'Semua Status' | StockStatus>('Semua Status');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [detailItem, setDetailItem] = useState<StockItem | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);

  // Form state
  const [fName, setFName] = useState('');
  const [fCategory, setFCategory] = useState<StockCategory>('Sayuran & Bumbu');
  const [fCondition, setFCondition] = useState<StockItem['condition']>('Segar');
  const [fQty, setFQty] = useState('1');
  const [fMinQty, setFMinQty] = useState('2');
  const [fUnit, setFUnit] = useState('kg');
  const [fPrice, setFPrice] = useState('15000');
  const [fDateIn, setFDateIn] = useState(new Date().toISOString().slice(0, 10));
  const [fHasExpiry, setFHasExpiry] = useState(true);
  const [fExpiryDate, setFExpiryDate] = useState(
    new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)
  );

  const summary = useMemo(() => {
    let aman = 0;
    let low = 0;
    let out = 0;
    for (const item of stock) {
      const st = computeStockStatus(item);
      if (st === 'Habis') out++;
      else if (st === 'Hampir Habis') low++;
      else aman++;
    }
    return { total: stock.length, aman, low, out };
  }, [stock]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stock.filter((item) => {
      const st = computeStockStatus(item);
      const matchCat = activeCategory === 'Semua' || item.category === activeCategory;
      const matchStatus = activeStatus === 'Semua Status' || st === activeStatus;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.condition.toLowerCase().includes(q);
      return matchCat && matchStatus && matchSearch;
    });
  }, [stock, search, activeCategory, activeStatus]);

  const openCreateModal = () => {
    const today = new Date().toISOString().slice(0, 10);
    const defaultExp = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    setEditingItem(null);
    setFName('');
    setFCategory('Sayuran & Bumbu');
    setFCondition('Segar');
    setFQty('2');
    setFMinQty('2');
    setFUnit('kg');
    setFPrice('15000');
    setFDateIn(today);
    setFHasExpiry(true);
    setFExpiryDate(defaultExp);
    setFormModalOpen(true);
  };

  const openEditModal = (item: StockItem) => {
    setDetailItem(null);
    setEditingItem(item);
    setFName(item.name);
    setFCategory(item.category);
    setFCondition(item.condition);
    setFQty(String(item.qty));
    setFMinQty(String(item.minQty));
    setFUnit(item.unit);
    setFPrice(String(item.price));
    setFDateIn(item.dateIn);
    setFHasExpiry(item.expiryDate !== null);
    setFExpiryDate(
      item.expiryDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
    );
    setFormModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(0, parseFloat(fQty) || 0);
    const minQty = Math.max(0, parseFloat(fMinQty) || 1);
    const price = Math.max(0, parseInt(fPrice, 10) || 0);
    if (!fName.trim()) return;

    const expiryDate = fHasExpiry && fExpiryDate ? fExpiryDate : null;
    let expDays = 999;
    if (expiryDate) {
      const diff = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
      expDays = Math.max(0, diff);
    }

    if (editingItem) {
      onUpdateStock({
        ...editingItem,
        name: fName.trim(),
        category: fCategory,
        condition: fCondition,
        qty,
        minQty,
        unit: fUnit.trim() || 'kg',
        price,
        dateIn: fDateIn || editingItem.dateIn,
        expiryDate,
        expDays,
        history: [`Baru saja - Edit Data (${qty} ${fUnit.trim() || 'kg'})`, ...editingItem.history],
      });
    } else {
      onAddStock({
        name: fName.trim(),
        category: fCategory,
        condition: fCondition,
        qty,
        minQty,
        unit: fUnit.trim() || 'kg',
        price,
        dateIn: fDateIn || new Date().toISOString().slice(0, 10),
        expiryDate,
        expDays,
      });
    }
    setFormModalOpen(false);
  };

  const liveDetail = detailItem ? stock.find((s) => s.id === detailItem.id) || null : null;

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Stock Summary Cards (Strictly 3 states + Total) */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3" aria-label="Ringkasan Stok">
        <button
          type="button"
          onClick={() => setActiveStatus('Semua Status')}
          className={`glass-card rounded-2xl p-3 sm:p-4 text-left transition-colors ${
            activeStatus === 'Semua Status' ? 'ring-2 ring-[#14532D]/30 bg-white' : 'hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-[#5a6e63]">Total Jenis</span>
            <Package className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-xl font-extrabold text-[#122019] font-mono tabular-nums">
            {summary.total}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus('Aman')}
          className={`rounded-2xl p-3 sm:p-4 bg-emerald-50/90 border border-emerald-200/70 text-left transition-colors ${
            activeStatus === 'Aman' ? 'ring-2 ring-emerald-500/40' : 'hover:bg-emerald-50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-emerald-800">Aman</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-xl font-extrabold text-[#14532D] font-mono tabular-nums">
            {summary.aman}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus('Hampir Habis')}
          className={`rounded-2xl p-3 sm:p-4 bg-amber-50/90 border border-amber-200/70 text-left transition-colors ${
            activeStatus === 'Hampir Habis' ? 'ring-2 ring-amber-500/40' : 'hover:bg-amber-50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-amber-800">Hampir Habis</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl font-extrabold text-amber-800 font-mono tabular-nums">
            {summary.low}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus('Habis')}
          className={`rounded-2xl p-3 sm:p-4 bg-rose-50/90 border border-rose-200/70 text-left transition-colors ${
            activeStatus === 'Habis' ? 'ring-2 ring-rose-500/40' : 'hover:bg-rose-50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-rose-800">Habis</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-xl font-extrabold text-rose-700 font-mono tabular-nums">
            {summary.out}
          </p>
        </button>
      </section>

      {/* 2. Search, View Mode Toggle & Add Button */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[210px] flex items-center h-11 bg-white/90 rounded-full px-4 border border-white shadow-xs">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama bahan, kategori, kondisi..."
            aria-label="Cari bahan di stok"
            className="w-full bg-transparent border-0 p-0 text-xs sm:text-sm text-[#122019] placeholder:text-slate-400 focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex items-center bg-white/90 rounded-full p-1 border border-white shadow-xs shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Tampilan Kartu"
            className={`min-h-[36px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'grid' ? 'bg-[#14532D] text-white' : 'text-[#5a6e63]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kartu</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-label="Tampilan Tabel"
            className={`min-h-[36px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'table' ? 'bg-[#14532D] text-white' : 'text-[#5a6e63]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tabel</span>
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="h-11 px-4 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Bahan</span>
        </button>
      </div>

      {/* 3. Category & Status Filters */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === cat
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : 'bg-white/85 text-[#5a6e63] hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setActiveStatus(st)}
                className={`min-h-[36px] px-3.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeStatus === st
                    ? 'bg-slate-800 text-white'
                    : 'bg-white/85 text-[#5a6e63] hover:bg-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono font-bold text-[#5a6e63] whitespace-nowrap shrink-0 tabular-nums">
            {filtered.length} bahan tampil
          </span>
        </div>
      </div>

      {/* 4. Stock List (Grid or SaaS Data Table) */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center flex flex-col items-center gap-2">
          <Package className="w-10 h-10 text-slate-300" />
          <p className="text-sm font-bold text-[#122019]">Bahan tidak ditemukan</p>
          <p className="text-xs text-[#5a6e63]">
            Ubah kata kunci pencarian atau reset filter kategori &amp; status.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveCategory('Semua');
              setActiveStatus('Semua Status');
            }}
            className="mt-2 min-h-[40px] px-4 py-2 rounded-full bg-emerald-50 text-[#16A34A] text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="glass-card rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-emerald-50/50 text-[11px] font-bold uppercase tracking-wider text-[#5a6e63]">
                  <th className="py-3 px-4">Bahan Pangan</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Stok / Min</th>
                  <th className="py-3 px-3">Tgl Masuk</th>
                  <th className="py-3 px-3">Kedaluwarsa</th>
                  <th className="py-3 px-3">Kondisi</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => {
                  const status = computeStockStatus(item);
                  const expSoon = isExpiringSoon(item);
                  const statusClass =
                    status === 'Aman'
                      ? 'text-emerald-700'
                      : status === 'Hampir Habis'
                        ? 'text-amber-700'
                        : 'text-rose-600';

                  return (
                    <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => setDetailItem(item)}
                          className="flex items-center gap-3 text-left"
                        >
                          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-emerald-50">
                            <IngredientVisual
                              name={item.name}
                              img={item.img}
                              categoryHint={item.category}
                            />
                          </div>
                          <div>
                            <p className="font-extrabold text-[#122019] whitespace-nowrap">
                              {item.name}
                            </p>
                            <p className="text-[11px] font-mono text-[#5a6e63] tabular-nums">
                              {formatRupiah(item.price)}/{item.unit}
                            </p>
                          </div>
                        </button>
                      </td>
                      <td className="py-3 px-3 text-[#345344] font-medium whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                        <span className="font-extrabold text-[#122019]">
                          {item.qty} {item.unit}
                        </span>
                        <span className="text-[11px] text-[#5a6e63]"> / Min {item.minQty}</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#5a6e63] whitespace-nowrap">
                        {item.dateIn}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] whitespace-nowrap">
                        {item.expiryDate ? (
                          <span className={expSoon ? 'text-amber-700 font-bold' : 'text-[#5a6e63]'}>
                            {item.expiryDate}
                          </span>
                        ) : (
                          <span className="text-slate-400">Tahan Lama</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[11px] text-[#345344] whitespace-nowrap">
                        {item.condition}
                      </td>
                      <td className={`py-3 px-3 font-bold whitespace-nowrap ${statusClass}`}>
                        {status}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustQty(item.id, -0.5)}
                            aria-label={`Kurangi ${item.name}`}
                            className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdjustQty(item.id, 1)}
                            aria-label={`Tambah ${item.name}`}
                            className="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.name}`}
                            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#122019] flex items-center justify-center"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStock(item.id)}
                            aria-label={`Hapus ${item.name}`}
                            className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const status = computeStockStatus(item);
            const expSoon = isExpiringSoon(item);
            const statusTextClass =
              status === 'Aman'
                ? 'text-emerald-700'
                : status === 'Habis'
                  ? 'text-rose-600'
                  : 'text-amber-700';
            const needsRestok = status === 'Habis' || status === 'Hampir Habis';
            const canSurplus = item.qty > 0 && (expSoon || item.qty >= 5);

            return (
              <article
                key={item.id}
                className="glass-card rounded-2xl p-3.5 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="flex items-start gap-3 flex-1 min-w-0 text-left"
                  >
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-emerald-50 border border-white shadow-2xs">
                      <IngredientVisual
                        name={item.name}
                        img={item.img}
                        categoryHint={item.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#122019] truncate">
                          {item.name}
                        </h3>
                        <span className={`text-[11px] font-bold shrink-0 ${statusTextClass}`}>
                          {status}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#345344] truncate">
                        {item.category} · {item.condition}
                      </p>
                      <p className="text-[11px] text-[#5a6e63] font-mono tabular-nums truncate">
                        Stok: <strong className="text-[#122019]">{item.qty} {item.unit}</strong> · Min{' '}
                        {item.minQty} {item.unit}
                      </p>
                      <p className="text-[10px] text-[#5a6e63] font-mono tabular-nums truncate">
                        Masuk: {item.dateIn} ·{' '}
                        {item.expiryDate ? `Exp: ${item.expiryDate}` : 'Non-perishable'}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Actions Row */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAdjustQty(item.id, -0.5)}
                      aria-label={`Kurangi stok ${item.name}`}
                      className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center active:scale-90 transition-all"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustQty(item.id, 1)}
                      aria-label={`Tambah stok ${item.name}`}
                      className="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] flex items-center justify-center active:scale-90 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailItem(item)}
                      aria-label={`Riwayat ${item.name}`}
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#5a6e63] flex items-center justify-center"
                    >
                      <History className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      aria-label={`Edit ${item.name}`}
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#122019] flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {needsRestok && (
                      <button
                        type="button"
                        onClick={() => onRestokToBelanja(item)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-emerald-600 hover:bg-[#14532D] text-white text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <ShoppingBasket className="w-3 h-3" />
                        <span>Belanja</span>
                      </button>
                    )}
                    {canSurplus && (
                      <button
                        type="button"
                        onClick={() => onPublishSurplus(item)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <Store className="w-3 h-3" />
                        <span>Surplus</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Stock Item Detail & History Modal */}
      <ModalSheet
        open={!!liveDetail}
        onClose={() => setDetailItem(null)}
        title="Detail & Riwayat Bahan"
      >
        {liveDetail && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-emerald-50">
                <IngredientVisual
                  name={liveDetail.name}
                  img={liveDetail.img}
                  categoryHint={liveDetail.category}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-base font-extrabold text-[#122019] truncate">
                  {liveDetail.name}
                </h4>
                <p className="text-xs text-[#5a6e63] font-mono tabular-nums">
                  {liveDetail.qty} {liveDetail.unit} (Min {liveDetail.minQty}) ·{' '}
                  {formatRupiah(liveDetail.price)}/{liveDetail.unit}
                </p>
                <p className="text-xs font-bold text-[#14532D] mt-0.5">
                  Status: {computeStockStatus(liveDetail)} · Kondisi: {liveDetail.condition}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-emerald-50/70 rounded-2xl p-3">
                <p className="text-[11px] text-[#5a6e63] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Tanggal Masuk</span>
                </p>
                <p className="font-mono font-bold text-[#122019] mt-0.5">{liveDetail.dateIn}</p>
              </div>
              <div className="bg-amber-50/70 rounded-2xl p-3">
                <p className="text-[11px] text-[#5a6e63] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Tanggal Kedaluwarsa</span>
                </p>
                <p className="font-mono font-bold text-[#122019] mt-0.5">
                  {liveDetail.expiryDate || 'Tidak ada (Tahan Lama)'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5">
              <p className="text-xs font-bold text-[#14532D] mb-2">Riwayat Stok Terbaru</p>
              <ul className="space-y-1 text-[11px] text-[#5a6e63] font-mono">
                {(liveDetail.history.length > 0
                  ? liveDetail.history
                  : ['Belum ada riwayat']
                )
                  .slice(0, 5)
                  .map((h, i) => (
                    <li key={i}>· {h}</li>
                  ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onAdjustQty(liveDetail.id, 1)}
                className="min-h-[42px] py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] text-xs font-bold"
              >
                +1 {liveDetail.unit} Masuk
              </button>
              <button
                type="button"
                onClick={() => onAdjustQty(liveDetail.id, -0.5)}
                className="min-h-[42px] py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold"
              >
                -0.5 {liveDetail.unit} Keluar
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const item = liveDetail;
                  setDetailItem(null);
                  onRestokToBelanja(item);
                }}
                className="w-full min-h-[42px] py-2.5 rounded-full bg-[#16A34A] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>Masukkan ke Rencana Belanja</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const item = liveDetail;
                  setDetailItem(null);
                  onPublishSurplus(item);
                }}
                className="w-full min-h-[42px] py-2.5 rounded-full bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Store className="w-4 h-4" />
                <span>Tawarkan ke Bahan Berlebih</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openEditModal(liveDetail)}
                  className="min-h-[42px] py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#122019] text-xs font-bold"
                >
                  Edit Bahan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = liveDetail.id;
                    setDetailItem(null);
                    onDeleteStock(id);
                  }}
                  className="min-h-[42px] py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalSheet>

      {/* Add / Edit Stock Modal */}
      <ModalSheet
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingItem ? 'Edit Bahan Dapur' : 'Tambah Bahan Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Nama Bahan</label>
            <input
              type="text"
              required
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              placeholder="Contoh: Bawang Merah"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Kategori</label>
              <select
                value={fCategory}
                onChange={(e) => setFCategory(e.target.value as StockCategory)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              >
                <option value="Bahan Pokok">Bahan Pokok</option>
                <option value="Daging & Protein">Daging &amp; Protein</option>
                <option value="Sayuran & Bumbu">Sayuran &amp; Bumbu</option>
                <option value="Bahan Pelengkap">Bahan Pelengkap</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Kondisi Bahan</label>
              <select
                value={fCondition}
                onChange={(e) => setFCondition(e.target.value as StockItem['condition'])}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              >
                <option value="Segar">Segar</option>
                <option value="Layak Pakai">Layak Pakai</option>
                <option value="Perlu Segera Diolah">Perlu Segera Diolah</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Jumlah Stok</label>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={fQty}
                onChange={(e) => setFQty(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Stok Minimum</label>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={fMinQty}
                onChange={(e) => setFMinQty(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Satuan</label>
              <input
                type="text"
                required
                value={fUnit}
                onChange={(e) => setFUnit(e.target.value)}
                placeholder="kg / bungkus"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">
                Harga Satuan (Rp)
              </label>
              <input
                type="number"
                min="0"
                required
                value={fPrice}
                onChange={(e) => setFPrice(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Tanggal Masuk</label>
              <input
                type="date"
                required
                value={fDateIn}
                onChange={(e) => setFDateIn(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#14532D] cursor-pointer">
              <input
                type="checkbox"
                checked={fHasExpiry}
                onChange={(e) => setFHasExpiry(e.target.checked)}
                className="w-4 h-4 rounded text-[#16A34A] focus:ring-emerald-600"
              />
              <span>Memiliki Tanggal Kedaluwarsa</span>
            </label>
            {fHasExpiry && (
              <input
                type="date"
                value={fExpiryDate}
                onChange={(e) => setFExpiryDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 mt-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan ke Inventori</span>
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};
