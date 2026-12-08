import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Lightbulb,
  Minus,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { ShoppingItem } from '../../types';
import { formatRupiah } from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';
import { ModalSheet } from '../ToastAndModals';

interface BelanjaViewProps {
  items: ShoppingItem[];
  onToggleBought: (id: string) => void;
  onToggleAll: (bought: boolean) => void;
  onAdjustQty: (id: string, delta: number) => void;
  onAddItem: (item: Omit<ShoppingItem, 'id' | 'bought'>) => void;
  onUpdateItem: (item: ShoppingItem) => void;
  onDeleteItem: (id: string) => void;
  onCompleteToStock: () => void;
}

export const BelanjaView: React.FC<BelanjaViewProps> = ({
  items,
  onToggleBought,
  onToggleAll,
  onAdjustQty,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onCompleteToStock,
}) => {
  const [statusFilter, setStatusFilter] = useState<'semua' | 'belum' | 'sudah'>('semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ShoppingItem | null>(null);
  const [fName, setFName] = useState('');
  const [fQty, setFQty] = useState('1');
  const [fUnit, setFUnit] = useState('kg');
  const [fPrice, setFPrice] = useState('15000');
  const [fVendor, setFVendor] = useState('Pasar Induk');

  const stats = useMemo(() => {
    const total = items.reduce((sum, i) => sum + i.qty * i.estPrice, 0);
    const boughtTotal = items
      .filter((i) => i.bought)
      .reduce((sum, i) => sum + i.qty * i.estPrice, 0);
    const remainingTotal = total - boughtTotal;
    const boughtCount = items.filter((i) => i.bought).length;
    const unboughtCount = items.length - boughtCount;
    const pct = items.length > 0 ? Math.round((boughtCount / items.length) * 100) : 0;
    return { total, boughtTotal, remainingTotal, boughtCount, unboughtCount, pct };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (statusFilter === 'belum') return items.filter((i) => !i.bought);
    if (statusFilter === 'sudah') return items.filter((i) => i.bought);
    return items;
  }, [items, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setFName('');
    setFQty('1');
    setFUnit('kg');
    setFPrice('15000');
    setFVendor('Pasar Induk');
    setModalOpen(true);
  };

  const openEdit = (item: ShoppingItem) => {
    setEditing(item);
    setFName(item.name);
    setFQty(String(item.qty));
    setFUnit(item.unit);
    setFPrice(String(item.estPrice));
    setFVendor(item.vendor || 'Pasar Induk');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(0.5, parseFloat(fQty) || 1);
    const estPrice = Math.max(0, parseInt(fPrice, 10) || 0);
    if (!fName.trim()) return;

    if (editing) {
      onUpdateItem({
        ...editing,
        name: fName.trim(),
        qty,
        unit: fUnit.trim() || 'kg',
        estPrice,
        vendor: fVendor.trim() || 'Pasar Induk',
      });
    } else {
      onAddItem({
        name: fName.trim(),
        qty,
        unit: fUnit.trim() || 'kg',
        estPrice,
        vendor: fVendor.trim() || 'Pasar Induk',
        tag: 'Kebutuhan Baru',
      });
    }
    setModalOpen(false);
  };

  const modalSubtotal = (parseFloat(fQty) || 0) * (parseInt(fPrice, 10) || 0);
  const allBought = items.length > 0 && stats.boughtCount === items.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Budget & Progress Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-8 glass-banner rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#14532D] uppercase tracking-wide">
                Estimasi Anggaran Belanja
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#122019] font-mono tabular-nums mt-0.5">
                {formatRupiah(stats.total)}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs font-medium text-[#5a6e63]">Status Belanja</span>
              <p className="text-sm font-extrabold text-[#14532D] font-mono tabular-nums mt-0.5">
                {stats.boughtCount} Sudah · {stats.unboughtCount} Belum
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[#345344]">
              <span>Realisasi Belanja</span>
              <span className="font-mono font-bold text-[#14532D] tabular-nums">
                {stats.pct}%
              </span>
            </div>
            <div className="w-full h-3 bg-white/70 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-emerald-900/10">
            <div className="bg-white/75 rounded-2xl p-3">
              <p className="text-[11px] font-medium text-[#5a6e63]">Sudah Dibeli</p>
              <p className="text-sm font-extrabold text-[#16A34A] font-mono tabular-nums mt-0.5">
                {formatRupiah(stats.boughtTotal)}
              </p>
            </div>
            <div className="bg-white/75 rounded-2xl p-3">
              <p className="text-[11px] font-medium text-[#5a6e63]">Belum Dibeli</p>
              <p className="text-sm font-extrabold text-amber-700 font-mono tabular-nums mt-0.5">
                {formatRupiah(stats.remainingTotal)}
              </p>
            </div>
          </div>
        </section>

        {/* Smart Tips & Add CTA */}
        <section className="lg:col-span-4 flex flex-col justify-between gap-3">
          <button
            type="button"
            onClick={openAdd}
            className="w-full min-h-[48px] bg-[#16A34A] hover:bg-[#14532D] text-white font-bold py-3.5 px-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="text-xs sm:text-sm whitespace-nowrap">
              Tambah Bahan ke Daftar
            </span>
          </button>

          <div className="glass-card rounded-2xl p-4 flex items-start gap-3 flex-1">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#122019]">Efisiensi Anggaran Dapur</p>
              <p className="text-[11px] text-[#5a6e63] leading-relaxed mt-1">
                Sisa kebutuhan belum dibeli{' '}
                <strong className="text-[#14532D] font-mono tabular-nums">
                  {formatRupiah(stats.remainingTotal)}
                </strong>
                . Tandai item yang sudah dibeli untuk sinkronisasi otomatis ke stok dapur.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Filter Tabs & Select All */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'semua' as const, label: `Semua (${items.length})` },
            { id: 'belum' as const, label: `Belum Dibeli (${stats.unboughtCount})` },
            { id: 'sudah' as const, label: `Sudah Dibeli (${stats.boughtCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : 'bg-white/85 text-[#5a6e63] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => onToggleAll(!allBought)}
            className="text-xs font-bold text-[#16A34A] hover:text-[#14532D] transition-colors whitespace-nowrap"
          >
            {allBought ? 'Tandai Belum Dibeli' : 'Tandai Semua Sudah Dibeli'}
          </button>
        )}
      </div>

      {/* Shopping Items List */}
      <section className="space-y-3">
        {visibleItems.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center flex flex-col items-center gap-2">
            <ShoppingCart className="w-10 h-10 text-slate-300" />
            <p className="text-sm font-bold text-[#122019]">Daftar belanja kosong</p>
            <p className="text-xs text-[#5a6e63]">
              Tambahkan kebutuhan bahan dari tombol di atas atau dari halaman Kelola Stok.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className={`glass-card rounded-2xl p-3.5 flex items-center gap-3 transition-opacity ${
                  item.bought ? 'opacity-80' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleBought(item.id)}
                  aria-label={item.bought ? `Batal beli ${item.name}` : `Tandai ${item.name} dibeli`}
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    item.bought
                      ? 'bg-[#16A34A] border-[#16A34A] text-white'
                      : 'border-emerald-500 bg-white'
                  }`}
                >
                  {item.bought && <Check className="w-4 h-4" />}
                </button>

                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-amber-50">
                  <IngredientVisual
                    name={item.name}
                    img={item.img}
                    categoryHint={item.name}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-xs sm:text-sm font-bold truncate ${
                        item.bought ? 'line-through text-slate-400' : 'text-[#122019]'
                      }`}
                    >
                      {item.name}
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#5a6e63] font-mono tabular-nums truncate">
                    {item.qty} {item.unit} × {formatRupiah(item.estPrice)}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-extrabold text-[#14532D] font-mono tabular-nums">
                      {formatRupiah(item.qty * item.estPrice)}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        item.bought ? 'text-[#16A34A]' : 'text-amber-700'
                      }`}
                    >
                      · {item.bought ? 'Sudah Dibeli' : 'Belum Dibeli'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustQty(item.id, -0.5)}
                      aria-label={`Kurangi jumlah ${item.name}`}
                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-extrabold font-mono tabular-nums w-9 text-center">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustQty(item.id, 0.5)}
                      aria-label={`Tambah jumlah ${item.name}`}
                      className="w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="p-1.5 text-slate-400 hover:text-[#16A34A] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Finalize Action Bar */}
      {items.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onCompleteToStock}
            className="w-full min-h-[52px] bg-slate-900 hover:bg-[#14532D] text-white rounded-2xl py-3.5 px-5 flex items-center justify-between shadow-lg active:scale-[0.99] transition-all"
          >
            <div className="text-left">
              <span className="block text-[10px] text-emerald-400 font-semibold uppercase tracking-wide">
                Sinkronisasi Inventori
              </span>
              <span className="text-xs sm:text-sm font-bold">
                Masukkan Item Sudah Dibeli ke Stok ({stats.boughtCount || items.length} Bahan)
              </span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-[#16A34A] flex items-center justify-center text-white shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Add / Edit Shopping Item Modal */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Kebutuhan Belanja' : 'Tambah Kebutuhan Belanja'}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Nama Bahan</label>
            <input
              type="text"
              required
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              placeholder="Contoh: Cabai Rawit"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Jumlah</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={fQty}
                onChange={(e) => setFQty(e.target.value)}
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
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Harga Satuan</label>
              <input
                type="number"
                min="0"
                required
                value={fPrice}
                onChange={(e) => setFPrice(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/70 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#345344]">Perhitungan Total Otomatis</span>
            <span className="font-mono font-extrabold text-[#14532D] tabular-nums">
              {formatRupiah(modalSubtotal)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Sumber / Pasar</label>
            <input
              type="text"
              value={fVendor}
              onChange={(e) => setFVendor(e.target.value)}
              placeholder="Contoh: Pasar Induk"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-sm transition-colors"
          >
            {editing ? 'Simpan Perubahan' : 'Simpan ke Daftar Belanja'}
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};
