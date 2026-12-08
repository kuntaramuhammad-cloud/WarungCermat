import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HeartHandshake,
  HelpCircle,
  MessageSquare,
  Navigation,
  QrCode,
  ShieldCheck,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { OrderItem, OrderStatus, UserRole } from '../../types';
import { APP_IMAGES, formatRupiah } from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';
import { SafeImage } from '../SafeImage';
import { ModalSheet } from '../ToastAndModals';

interface PesananViewProps {
  orders: OrderItem[];
  role: UserRole;
  onApproveOrder: (id: string) => void;
  onRejectOrder: (id: string) => void;
  onCompleteOrderDirect: (id: string) => void;
  onOpenQrVerification: (order: OrderItem) => void;
}

const STATUS_TABS: Array<'Semua' | OrderStatus> = [
  'Semua',
  'Menunggu',
  'Disetujui',
  'Selesai',
  'Dibatalkan',
];

export const PesananView: React.FC<PesananViewProps> = ({
  orders,
  role,
  onApproveOrder,
  onRejectOrder,
  onCompleteOrderDirect,
  onOpenQrVerification,
}) => {
  const [directionTab, setDirectionTab] = useState<'semua' | 'masuk' | 'keluar'>('semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchDir =
        role === 'pembeli' || directionTab === 'semua' ? true : o.direction === directionTab;
      const matchStatus = statusFilter === 'Semua' || o.status === statusFilter;
      return matchDir && matchStatus;
    });
  }, [orders, role, directionTab, statusFilter]);

  const counts = useMemo(() => {
    return {
      semua: orders.length,
      menunggu: orders.filter((o) => o.status === 'Menunggu').length,
      disetujui: orders.filter((o) => o.status === 'Disetujui').length,
      selesai: orders.filter((o) => o.status === 'Selesai').length,
      dibatalkan: orders.filter((o) => o.status === 'Dibatalkan').length,
    };
  }, [orders]);

  return (
    <div className="flex flex-col gap-4">
      {/* Direction Tabs */}
      {role === 'umkm' && (
        <div className="glass-card p-1.5 rounded-2xl flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDirectionTab('semua')}
            className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              directionTab === 'semua'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-[#5a6e63] hover:text-[#122019]'
            }`}
          >
            Semua Pesanan <span className="ml-1 font-mono tabular-nums">({counts.semua})</span>
          </button>
          <button
            type="button"
            onClick={() => setDirectionTab('masuk')}
            className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              directionTab === 'masuk'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-[#5a6e63] hover:text-[#122019]'
            }`}
          >
            Permintaan Masuk{' '}
            <span className="ml-1 font-mono tabular-nums">({counts.menunggu})</span>
          </button>
          <button
            type="button"
            onClick={() => setDirectionTab('keluar')}
            className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              directionTab === 'keluar'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-[#5a6e63] hover:text-[#122019]'
            }`}
          >
            Pengajuan Saya
          </button>
        </div>
      )}

      {/* Impact Summary Card */}
      <section className="glass-banner rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#14532D] text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
              Ringkasan Pesanan Sirkular
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-[#122019] font-mono tabular-nums">
              {counts.menunggu} Menunggu · {counts.disetujui} Disetujui · {counts.selesai} Selesai
            </h2>
            <p className="text-xs text-[#345344]">
              Koordinasi pengambilan antara UMKM penjual dan peternak / pengolah kompos
            </p>
          </div>
        </div>
      </section>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {STATUS_TABS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              statusFilter === st
                ? 'bg-[#14532D] text-white'
                : 'bg-white/85 text-[#5a6e63] hover:bg-white'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Order List */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#122019]">Tidak ada pesanan</p>
          <p className="text-xs text-[#5a6e63]">
            Belum ada pesanan dengan status &ldquo;{statusFilter}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('Semua')}
            className="mt-2 px-4 py-2 rounded-full bg-emerald-50 text-[#16A34A] text-xs font-bold"
          >
            Lihat Semua
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((order) => {
            const statusColor =
              order.status === 'Menunggu'
                ? 'text-amber-700'
                : order.status === 'Disetujui'
                  ? 'text-sky-700'
                  : order.status === 'Selesai'
                    ? 'text-emerald-700'
                    : 'text-rose-600';

            return (
              <article
                key={order.id}
                className="glass-card rounded-3xl p-4 shadow-xs flex flex-col justify-between gap-3"
              >
                <div>
                  {/* Header Metadata */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 text-xs">
                    <span className="font-mono font-bold text-[#5a6e63]">
                      #{order.id} · {order.categoryLabel}
                    </span>
                    <span className={`font-bold ${statusColor}`}>{order.status}</span>
                  </div>

                  {/* Body */}
                  <div className="py-3 flex gap-3">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-emerald-50">
                      <IngredientVisual
                        name={order.product}
                        img={order.img}
                        categoryHint={order.categoryLabel}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#122019] truncate">
                          {order.product}
                        </h3>
                        <span className="text-xs font-mono font-extrabold text-[#14532D] shrink-0 tabular-nums">
                          {order.isFreeMitra ? 'Gratis/Mitra' : formatRupiah(order.total)}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#16A34A] font-mono tabular-nums mt-0.5">
                        Jumlah: {order.qty} {order.unit}
                      </p>

                      <div className="mt-2 p-2.5 rounded-xl bg-slate-50/90 text-[11px] space-y-1">
                        <p className="text-[#345344] flex items-center gap-1.5 truncate">
                          <Store className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                          <span className="truncate">
                            <strong>Penjual:</strong> {order.seller}
                          </span>
                        </p>
                        <p className="font-semibold text-[#122019] flex items-center gap-1.5 truncate">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <span className="truncate">
                            <strong>Pembeli:</strong> {order.buyer} ({order.buyerRoleLabel})
                          </span>
                        </p>
                        <p className="text-[#5a6e63] font-mono flex items-center gap-1.5 truncate">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            Tanggal: {order.orderDate} · {order.time}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  {order.status === 'Menunggu' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRejectOrder(order.id)}
                        className="flex-1 min-w-[100px] min-h-[42px] py-2 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Batalkan</span>
                      </button>
                      {role === 'umkm' ? (
                        <button
                          type="button"
                          onClick={() => onApproveOrder(order.id)}
                          className="flex-[2] min-w-[140px] min-h-[42px] py-2 px-3 rounded-xl bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Check className="w-4 h-4" />
                          <span>Terima &amp; Setujui</span>
                        </button>
                      ) : (
                        <div className="flex-[2] min-h-[42px] py-2 px-3 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold flex items-center justify-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          <span>Menunggu Konfirmasi UMKM</span>
                        </div>
                      )}
                    </>
                  )}

                  {order.status === 'Disetujui' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRejectOrder(order.id)}
                        className="min-h-[42px] py-2 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                      >
                        Batalkan
                      </button>
                      {role === 'umkm' && (
                        <button
                          type="button"
                          onClick={() => onCompleteOrderDirect(order.id)}
                          className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Tandai Selesai</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenQrVerification(order)}
                        className={`${
                          role === 'pembeli' ? 'flex-1' : ''
                        } min-h-[42px] py-2 px-3 rounded-xl bg-[#0F766E] hover:bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors`}
                      >
                        <QrCode className="w-4 h-4" />
                        <span>{role === 'pembeli' ? 'Tunjukkan QR Pengambilan' : 'QR'}</span>
                      </button>
                    </>
                  )}

                  {order.status === 'Selesai' && (
                    <button
                      type="button"
                      onClick={() => onOpenQrVerification(order)}
                      className="w-full min-h-[42px] py-2 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Lihat Bukti Serah Terima &amp; QR</span>
                    </button>
                  )}

                  {order.status === 'Dibatalkan' && (
                    <div className="w-full py-2 px-3 rounded-xl bg-rose-50/70 text-rose-600 text-xs font-semibold text-center">
                      Pesanan ini telah dibatalkan
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface QrVerifikasiViewProps {
  order: OrderItem;
  onConfirmHandover: (orderId: string) => void;
  onNotify: (title: string, msg: string, tone?: 'emerald' | 'amber' | 'rose') => void;
  onBack: () => void;
}

export const QrVerifikasiView: React.FC<QrVerifikasiViewProps> = ({
  order,
  onConfirmHandover,
  onNotify,
  onBack,
}) => {
  const [copied, setCopied] = useState(false);
  const [checkWeight, setCheckWeight] = useState(true);
  const [checkClean, setCheckClean] = useState(true);
  const [photoAttached, setPhotoAttached] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState(
    `Halo ${order.driverName}, pesanan #${order.id} (${order.product} ${order.qty} ${order.unit}) sudah siap diambil di ${order.pickupLocation}.`
  );

  const isCompleted = order.status === 'Selesai';
  const completedChecks = (checkWeight ? 1 : 0) + (checkClean ? 1 : 0) + (photoAttached ? 1 : 0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.qrCode);
      setCopied(true);
      onNotify('Kode Disalin', order.qrCode, 'emerald');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Kode Verifikasi', order.qrCode, 'emerald');
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(chatMsg);
      onNotify('Pesan Disalin', 'Silakan tempel ke WhatsApp mitra penjemput', 'emerald');
      setChatOpen(false);
    } catch {
      onNotify('Mode Demo Lokal', 'Integrasi WhatsApp eksternal belum aktif; pesan siap disalin manual.', 'amber');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-[#16A34A] uppercase tracking-wider block">
              {isCompleted ? 'Serah Terima Tuntas' : 'Siap Scan QR'}
            </span>
            <p className="text-sm font-extrabold text-[#122019] truncate">
              #{order.id} · {order.product}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-bold text-[#14532D]">{order.time}</span>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Pusat Bantuan dan FAQ"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col items-center text-center">
          <p className="text-xs font-bold text-[#14532D] flex items-center gap-1.5 mb-4">
            <QrCode className="w-4 h-4 text-[#16A34A]" />
            <span>Tunjukkan QR ke Mitra Penjemput</span>
          </p>

          <div className="p-4 rounded-2xl bg-white shadow-md border border-emerald-100 mb-4">
            <svg
              className="w-44 h-44 text-[#122019]"
              fill="currentColor"
              viewBox="0 0 120 120"
              role="img"
              aria-label={`QR Code verifikasi ${order.qrCode}`}
            >
              <rect fill="currentColor" height="30" rx="4" width="30" x="6" y="6" />
              <rect fill="#FFFFFF" height="18" rx="2" width="18" x="12" y="12" />
              <rect fill="currentColor" height="10" rx="1.5" width="10" x="16" y="16" />

              <rect fill="currentColor" height="30" rx="4" width="30" x="84" y="6" />
              <rect fill="#FFFFFF" height="18" rx="2" width="18" x="90" y="12" />
              <rect fill="currentColor" height="10" rx="1.5" width="10" x="94" y="16" />

              <rect fill="currentColor" height="30" rx="4" width="30" x="6" y="84" />
              <rect fill="#FFFFFF" height="18" rx="2" width="18" x="12" y="90" />
              <rect fill="currentColor" height="10" rx="1.5" width="10" x="16" y="94" />

              <rect height="6" rx="1" width="6" x="42" y="16" />
              <rect height="6" rx="1" width="6" x="54" y="16" />
              <rect height="6" rx="1" width="6" x="66" y="16" />
              <rect height="6" rx="1" width="6" x="16" y="42" />
              <rect height="6" rx="1" width="6" x="16" y="54" />
              <rect height="6" rx="1" width="6" x="16" y="66" />

              <rect height="12" rx="1" width="6" x="42" y="30" />
              <rect height="6" rx="1" width="12" x="54" y="24" />
              <rect height="18" rx="1" width="6" x="72" y="30" />
              <rect height="12" rx="1" width="6" x="30" y="42" />
              <rect height="6" rx="1" width="12" x="30" y="60" />
              <rect height="6" rx="1" width="6" x="48" y="42" />
              <rect height="6" rx="1" width="12" x="66" y="54" />
              <rect height="18" rx="1" width="6" x="84" y="42" />
              <rect height="6" rx="1" width="18" x="96" y="48" />
              <rect height="12" rx="1" width="12" x="102" y="60" />
              <rect height="12" rx="1" width="6" x="42" y="66" />
              <rect height="6" rx="1" width="6" x="54" y="66" />
              <rect height="6" rx="1" width="12" x="42" y="84" />
              <rect height="12" rx="1" width="6" x="60" y="78" />
              <rect height="6" rx="1" width="18" x="72" y="84" />
              <rect height="6" rx="1" width="12" x="96" y="78" />
              <rect height="18" rx="1" width="6" x="84" y="96" />
              <rect height="6" rx="1" width="18" x="96" y="96" />
              <rect height="12" rx="1" width="12" x="42" y="102" />
              <rect height="18" rx="1" width="6" x="60" y="96" />
              <rect height="12" rx="1" width="6" x="72" y="102" />

              <circle cx="60" cy="60" fill="#FFFFFF" r="14" />
              <circle cx="60" cy="60" fill="#14532D" r="11" />
              <path
                d="M57 65C57 60 62 55 64 54C64 56 63 60 61 63C62.5 63 64 61.5 64.5 60.5C64.5 63 61.5 65.5 57 65Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>

          <div className="flex items-center justify-center gap-2">
            <code className="font-mono text-xs sm:text-sm font-bold tracking-wider text-[#122019] bg-emerald-50 px-3.5 py-2 rounded-xl">
              {order.qrCode}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Salin Kode Verifikasi"
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                copied
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-[#14532D]'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-[#5a6e63] mt-3 max-w-xs leading-relaxed">
            Mitra memindai QR ini saat bahan selesai ditimbang bersama di lokasi warung.
          </p>
        </section>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <section className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 bg-emerald-100">
                <SafeImage src={APP_IMAGES.buSri} alt={order.driverName} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-[#122019] truncate">
                  {order.driverName} · <span className="text-[#16A34A]">{order.buyerRoleLabel}</span>
                </p>
                <p className="text-xs text-[#5a6e63] truncate">
                  {order.buyer} · {order.driverVehicle}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="min-h-[42px] py-2 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Pesan Mitra</span>
              </button>
              <button
                type="button"
                onClick={() => setRouteOpen(true)}
                className="min-h-[42px] py-2 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#122019] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>Info Lokasi</span>
              </button>
            </div>
          </section>

          <section className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 bg-emerald-50">
                <IngredientVisual
                  name={order.product}
                  img={order.img}
                  categoryHint={order.categoryLabel}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-extrabold text-[#122019]">{order.product}</h3>
                <p className="text-xs text-[#5a6e63] font-mono tabular-nums mt-0.5">
                  {order.qty} {order.unit} · {order.categoryLabel}
                </p>
                <p className="text-[11px] text-[#345344] mt-0.5">Penjual: {order.seller}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/80 flex items-start gap-2.5">
              <Store className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#122019]">Titik Ambil</p>
                <p className="text-[11px] text-[#5a6e63] truncate">{order.pickupLocation}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#14532D] text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">
                  Dampak Tercipta
                </p>
                <p className="text-sm font-extrabold font-mono tabular-nums">
                  +{order.qty} {order.unit} Bahan Terselamatkan
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-xs font-bold text-emerald-200">
                  -{(order.qty * 2.5).toFixed(1)} kg
                </p>
                <p className="text-[10px] text-emerald-100/80">CO2e Metana</p>
              </div>
            </div>
          </section>

          <section className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#122019]">Checklist Serah Terima</h3>
              <span className="text-xs font-mono font-bold text-[#16A34A] tabular-nums">
                {completedChecks} dari 3 Selesai
              </span>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checkWeight}
                  onChange={(e) => setCheckWeight(e.target.checked)}
                  className="w-5 h-5 rounded-md text-[#16A34A] focus:ring-emerald-600"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#122019]">Timbang Ulang Bersama Mitra</p>
                  <p className="text-[11px] text-[#5a6e63] font-mono tabular-nums">
                    Sesuai timbangan dapur: {order.qty} {order.unit}
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checkClean}
                  onChange={(e) => setCheckClean(e.target.checked)}
                  className="w-5 h-5 rounded-md text-[#16A34A] focus:ring-emerald-600"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#122019]">Wadah &amp; Karung Bersih</p>
                  <p className="text-[11px] text-[#5a6e63]">
                    Bebas cemaran plastik atau residu anorganik
                  </p>
                </div>
              </label>

              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#5a6e63] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#122019]">Foto Bukti Penyerahan</p>
                    <p className="text-[11px] text-[#5a6e63] truncate">
                      {photoAttached
                        ? `Checklist bukti dicatat (${order.id.toLowerCase()})`
                        : 'Opsional · Tandai bila sudah difoto'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoAttached((prev) => !prev);
                    onNotify(
                      !photoAttached ? 'Bukti Ditandai' : 'Tanda Dihapus',
                      !photoAttached
                        ? 'Checklist dokumentasi penyerahan ditandai selesai'
                        : 'Tanda foto bukti dibatalkan',
                      'emerald'
                    );
                  }}
                  className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
                    photoAttached
                      ? 'bg-emerald-100 text-[#14532D]'
                      : 'bg-white border border-slate-200 text-[#122019] hover:bg-slate-100'
                  }`}
                >
                  {photoAttached ? 'Sudah Dicatat' : 'Tandai Ada'}
                </button>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-2">
            {isCompleted ? (
              <div className="w-full min-h-[48px] py-3.5 px-5 rounded-full bg-emerald-100 text-[#14532D] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                <span>Serah Terima Berhasil Diverifikasi</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onConfirmHandover(order.id)}
                className="w-full min-h-[50px] py-3.5 px-5 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs sm:text-sm font-extrabold shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Konfirmasi Serah Terima Selesai</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] py-2 text-center text-xs font-bold text-[#5a6e63] hover:text-[#14532D] transition-colors"
            >
              Kembali ke Kelola Pesanan
            </button>
          </div>
        </div>
      </div>

      <ModalSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Bantuan Serah Terima QR"
      >
        <div className="space-y-3 text-xs text-[#345344] leading-relaxed">
          <p>
            <strong>1. Verifikasi Berat:</strong> Pastikan bahan ditimbang ulang bersama mitra
            penjemput sebelum QR dipindai.
          </p>
          <p>
            <strong>2. Pemindaian QR:</strong> Mitra dapat memindai kode QR atau memasukkan kode
            verifikasi secara manual.
          </p>
          <p>
            <strong>3. Konfirmasi Akhir:</strong> Tekan tombol Konfirmasi Serah Terima Selesai
            untuk mencatat penyelamatan bahan ke laporan efisiensi.
          </p>
        </div>
      </ModalSheet>

      <ModalSheet
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Template Pesan Koordinasi Mitra"
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#5a6e63]">
            Mode demo lokal belum terhubung ke API WhatsApp langsung. Anda dapat menyalin template
            pesan di bawah untuk dikirim ke <strong>{order.driverName}</strong>:
          </p>
          <textarea
            rows={3}
            value={chatMsg}
            onChange={(e) => setChatMsg(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyMessage}
            className="w-full min-h-[44px] py-2.5 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white font-bold transition-colors"
          >
            Salin Pesan ke Clipboard
          </button>
        </div>
      </ModalSheet>

      <ModalSheet
        open={routeOpen}
        onClose={() => setRouteOpen(false)}
        title="Detail Lokasi & Penjemputan"
      >
        <div className="space-y-3 text-xs text-[#345344]">
          <div className="p-3 rounded-2xl bg-emerald-50/70 space-y-1">
            <p className="font-bold text-[#14532D]">Titik Serah Terima</p>
            <p>{order.pickupLocation}</p>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 space-y-1">
            <p className="font-bold text-[#122019]">Armada &amp; Jadwal</p>
            <p>Mitra: {order.buyer} ({order.buyerRoleLabel})</p>
            <p>Petugas: {order.driverName} · {order.driverVehicle}</p>
            <p className="font-mono">Jadwal: {order.orderDate} · {order.time}</p>
          </div>
          <p className="text-[11px] text-[#5a6e63]">
            Catatan DEMO: Peta GPS interaktif tidak diaktifkan pada mode demo lokal; koordinat dan
            titik ambil ditampilkan sebagai informasi referensi.
          </p>
        </div>
      </ModalSheet>
    </div>
  );
};
