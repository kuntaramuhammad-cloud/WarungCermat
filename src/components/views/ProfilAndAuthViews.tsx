import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Clock,
  Download,
  Leaf,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
  ArrowLeftRight,
  TrendingUp,
} from 'lucide-react';
import { AppSettings, StockItem, UserProfile, UserRole, ViewId } from '../../types';
import { APP_IMAGES } from '../../data/initialData';
import { SafeImage } from '../SafeImage';
import { ModalSheet } from '../ToastAndModals';

interface ProfilViewProps {
  user: UserProfile;
  role: UserRole;
  settings: AppSettings;
  stock: StockItem[];
  onUpdateUser: (user: UserProfile) => void;
  onToggleSetting: (key: keyof AppSettings) => void;
  onSwitchRole: () => void;
  onLogout: () => void;
  onResetDemo: () => void;
  onOpenOnboarding: () => void;
  onOpenLaporan: () => void;
  onNotify: (title: string, msg: string, tone?: 'emerald' | 'amber' | 'rose') => void;
}

const WEEKLY_RATIO = [
  { day: 'Sn', usedPct: 86, inKg: 14 },
  { day: 'Sl', usedPct: 93, inKg: 16 },
  { day: 'Rb', usedPct: 94, inKg: 18 },
  { day: 'Km', usedPct: 94, inKg: 15 },
  { day: 'Jm', usedPct: 97, inKg: 21 },
  { day: 'Sb', usedPct: 94, inKg: 19 },
  { day: 'Mg', usedPct: 98, inKg: 17 },
];

export const ProfilView: React.FC<ProfilViewProps> = ({
  user,
  role,
  settings,
  stock,
  onUpdateUser,
  onToggleSetting,
  onSwitchRole,
  onLogout,
  onResetDemo,
  onOpenOnboarding,
  onOpenLaporan,
  onNotify,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [fName, setFName] = useState(user.name);
  const [fWarung, setFWarung] = useState(user.warung);
  const [fBusinessType, setFBusinessType] = useState(user.businessType);
  const [fLocation, setFLocation] = useState(user.location);
  const [fPhone, setFPhone] = useState(user.phone);
  const [fEmail, setFEmail] = useState(user.email);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim() || !fWarung.trim() || !fLocation.trim()) return;
    onUpdateUser({
      ...user,
      name: fName.trim(),
      warung: fWarung.trim(),
      businessType: fBusinessType.trim() || user.businessType,
      location: fLocation.trim(),
      phone: fPhone.trim(),
      email: fEmail.trim() || user.email,
    });
    setEditOpen(false);
  };

  const handleDownloadCsv = () => {
    const headers = ['Nama Bahan', 'Kategori', 'Jumlah', 'Satuan', 'Harga Satuan', 'Sisa Hari Exp'];
    const rows = stock.map((s) => [
      `"${s.name}"`,
      `"${s.category}"`,
      s.qty,
      s.unit,
      s.price,
      s.expDays,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Laporan_Efisiensi_WarungCermat.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Laporan Diunduh', 'Laporan_Efisiensi_WarungCermat.csv berhasil disimpan', 'emerald');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Profile Card */}
      <section className="glass-card rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-emerald-500/25 shrink-0">
            <SafeImage src={APP_IMAGES.buSri} alt={user.name} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#16A34A] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Profil UMKM (DEMO) · {user.partnerId}</span>
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-[#122019] truncate">
              {user.warung}
            </h2>
            <p className="text-xs text-[#5a6e63] truncate">
              {user.name} · {user.businessType}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#14532D] font-medium mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span>{user.location}</span>
              </span>
              <span className="flex items-center gap-1 font-mono text-[11px] text-[#5a6e63]">
                <Phone className="w-3 h-3 text-[#16A34A] shrink-0" />
                <span>{user.phone}</span>
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#5a6e63]">
                <Mail className="w-3 h-3 text-[#16A34A] shrink-0" />
                <span>{user.email}</span>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFName(user.name);
            setFWarung(user.warung);
            setFBusinessType(user.businessType);
            setFLocation(user.location);
            setFPhone(user.phone);
            setFEmail(user.email);
            setEditOpen(true);
          }}
          className="min-h-[42px] px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Edit Profil Usaha</span>
        </button>
      </section>

      {/* Efficiency Metrics Bento + Weekly Ratio Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Metrics Bento */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between px-1 gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a6e63]">
              Dampak &amp; Efisiensi Bulan Ini
            </h3>
            <div className="flex items-center gap-2">
              {role === 'umkm' && (
                <button
                  type="button"
                  onClick={onOpenLaporan}
                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Buka Laporan Lengkap
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#14532D] hover:bg-[#16A34A] text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 glass-banner rounded-3xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#345344]">Total Biaya Terhemat</p>
                <p className="text-2xl font-extrabold text-[#122019] font-mono tabular-nums mt-0.5">
                  Rp 1.450.000
                </p>
                <p className="text-[11px] font-bold text-[#16A34A] mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+24.8% vs bulan lalu · Dapur efisien</span>
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#16A34A] text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] opacity-85">Hemat</span>
                <span className="text-sm font-extrabold font-mono tabular-nums">32%</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 space-y-2">
              <p className="text-[11px] font-semibold text-[#5a6e63]">Penyelamatan Bahan</p>
              <p className="text-xl font-extrabold text-[#122019] font-mono tabular-nums">
                185 kg
              </p>
              <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: '92%' }} />
              </div>
              <p className="text-[10px] text-[#5a6e63] font-medium">92% dari target bulanan</p>
            </div>

            <div className="glass-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-[#5a6e63]">Rasio Terpakai</p>
                <Award className="w-4 h-4 text-[#16A34A]" />
              </div>
              <p className="text-xl font-extrabold text-[#14532D] font-mono tabular-nums">
                96%
              </p>
              <p className="text-[10px] text-[#16A34A] font-semibold">
                Penggunaan stok dapur optimal
              </p>
            </div>
          </div>
        </section>

        {/* Weekly Ratio Bar Chart */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#122019]">
                Rasio Belanja vs Terpakai
              </h3>
              <p className="text-[11px] text-[#5a6e63]">7 Hari Terakhir (Kg bahan segar)</p>
            </div>
            <span className="text-xs font-mono font-bold text-[#16A34A] tabular-nums">
              Optimal 96%
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-36 pt-2 border-b border-slate-100 pb-2">
            {WEEKLY_RATIO.map((row) => (
              <div key={row.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full max-w-[24px] h-full bg-emerald-100 rounded-t-lg flex items-end overflow-hidden">
                  <div
                    className="w-full bg-[#14532D] rounded-t-lg transition-all"
                    style={{ height: `${row.usedPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono font-semibold text-[#5a6e63]">
                  {row.day}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#5a6e63]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D]" />
              Bahan Terpakai (96%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-100 border border-emerald-300" />
              Stok Masuk
            </span>
          </div>
        </section>
      </div>

      {/* Operational Settings */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a6e63] px-1">
          Pengaturan &amp; Operasional Warung
        </h3>
        <div className="glass-card rounded-3xl divide-y divide-slate-100 overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#16A34A] shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#122019]">
                  Notifikasi Stok Kritis
                </p>
                <p className="text-[11px] text-[#5a6e63]">
                  Peringatkan otomatis saat bahan menyentuh batas minimum
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notifKritis}
              aria-label="Toggle Notifikasi Stok Kritis"
              onClick={() => onToggleSetting('notifKritis')}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                settings.notifKritis ? 'bg-[#16A34A]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  settings.notifKritis ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#122019]">
                  Pengingat H-1 Kedaluwarsa
                </p>
                <p className="text-[11px] text-[#5a6e63]">
                  Sarankan penawaran surplus sehari sebelum batas pakai
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notifExp}
              aria-label="Toggle Pengingat H-1 Kedaluwarsa"
              onClick={() => onToggleSetting('notifExp')}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                settings.notifExp ? 'bg-[#16A34A]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  settings.notifExp ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={onSwitchRole}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-emerald-50/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ArrowLeftRight className="w-5 h-5 text-[#16A34A] shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#122019]">
                  Ganti Peran ({role === 'umkm' ? 'Pemilik UMKM' : 'Pembeli Pangan'})
                </p>
                <p className="text-[11px] text-[#5a6e63]">
                  Beralih antara antarmuka dapur UMKM dan pembeli pasar surplus
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-emerald-50/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Leaf className="w-5 h-5 text-[#14532D] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#122019]">
                Lihat Panduan Awal WarungCermat
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-amber-50/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <RotateCcw className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#122019]">Reset Data Simulasi DEMO</p>
                <p className="text-[11px] text-[#5a6e63]">
                  Kembalikan 25 stok bahan, belanja &amp; pesanan ke kondisi awal (lokal)
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-rose-50/50 text-rose-600 transition-colors"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5 shrink-0" />
              <span className="text-xs sm:text-sm font-bold">Keluar Aplikasi</span>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </section>

      {/* Edit Profile Modal */}
      <ModalSheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profil Usaha">
        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Nama Pengguna</label>
            <input
              type="text"
              required
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Nama UMKM</label>
            <input
              type="text"
              required
              value={fWarung}
              onChange={(e) => setFWarung(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Jenis Kuliner</label>
              <input
                type="text"
                value={fBusinessType}
                onChange={(e) => setFBusinessType(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Lokasi Usaha</label>
              <input
                type="text"
                required
                value={fLocation}
                onChange={(e) => setFLocation(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Nomor HP</label>
              <input
                type="text"
                value={fPhone}
                onChange={(e) => setFPhone(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Email Akun</label>
              <input
                type="email"
                value={fEmail}
                onChange={(e) => setFEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full min-h-[44px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-sm transition-colors"
          >
            Simpan Perubahan
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};

interface AuthFlowProps {
  mode: Extract<ViewId, 'onboarding' | 'login' | 'role'>;
  onSelectRole: (role: UserRole) => void;
  onNavigate: (view: ViewId) => void;
}

const SLIDES = [
  {
    badge: 'Zero Waste Warung',
    title: 'Kelola Stok Dapur Lebih Cermat',
    desc: 'Pantau bahan pangan harian, cegah stok kritis, dan kurangi bahan terbuang hingga 30%.',
  },
  {
    badge: 'Peringatan Otomatis',
    title: 'Deteksi Bahan Hampir Kedaluwarsa',
    desc: 'Dapatkan notifikasi H-1 sebelum bahan rusak dan ubah menjadi penawaran hemat.',
  },
  {
    badge: 'Pasar Surplus Lokal',
    title: 'Jual & Beli Bahan Berlebih',
    desc: 'Hubungkan UMKM kuliner dengan pembeli sekitar untuk menyelamatkan pangan berkualitas.',
  },
];

export const AuthFlowView: React.FC<AuthFlowProps> = ({ mode, onSelectRole, onNavigate }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [loginId, setLoginId] = useState('busri@warungcermat.id');
  const [loginPw, setLoginPw] = useState('••••••••');

  if (mode === 'onboarding') {
    const s = SLIDES[slideIdx];
    return (
      <div className="min-h-[82vh] flex flex-col justify-between py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-base font-extrabold text-[#14532D]">WarungCermat</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-xs font-bold text-[#5a6e63] hover:text-[#14532D] px-3 py-1.5 rounded-full bg-white/80"
          >
            Lewati
          </button>
        </div>

        <div className="glass-banner rounded-3xl p-7 text-center flex flex-col items-center shadow-md my-6">
          <div className="w-28 h-28 rounded-3xl overflow-hidden mb-5 bg-white/70 p-1 shadow-xs">
            <SafeImage src={APP_IMAGES.basket} alt={s.title} className="w-full h-full object-cover rounded-2xl" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#14532D] mb-2">
            {s.badge}
          </span>
          <h1 className="text-2xl font-extrabold text-[#14532D] leading-snug mb-3">{s.title}</h1>
          <p className="text-xs sm:text-sm text-[#345344] leading-relaxed">{s.desc}</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-center gap-2">
            {SLIDES.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === slideIdx ? 'w-7 bg-[#16A34A]' : 'w-2 bg-emerald-200'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (slideIdx < SLIDES.length - 1) setSlideIdx((i) => i + 1);
              else onNavigate('dashboard');
            }}
            className="w-full min-h-[46px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-bold shadow-md transition-colors"
          >
            {slideIdx === SLIDES.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'login') {
    return (
      <div className="glass-card rounded-3xl p-6 shadow-lg space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#14532D]">Masuk WarungCermat</h1>
            <p className="text-xs text-[#5a6e63]">Kelola dapur hemat &amp; tanpa limbah</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!loginId.trim() || !loginPw.trim()) return;
            onNavigate('role');
          }}
          className="space-y-3.5"
        >
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">
              Email atau Nomor HP
            </label>
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium focus:border-[#16A34A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Kata Sandi</label>
            <input
              type="password"
              required
              value={loginPw}
              onChange={(e) => setLoginPw(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium focus:border-[#16A34A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-bold shadow-sm transition-colors"
          >
            Masuk
          </button>
        </form>

        <button
          type="button"
          onClick={() => onNavigate('role')}
          className="w-full min-h-[44px] py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#14532D] text-xs font-extrabold transition-colors"
        >
          Masuk Demo Cepat (Tanpa Server)
        </button>
        <p className="text-[11px] text-center text-[#5a6e63]">
          Catatan DEMO: Data sesi dan inventori disimpan secara lokal di perangkat Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">
          Pilih Peran Anda · Mode DEMO
        </span>
        <h1 className="text-2xl font-extrabold text-[#14532D] mt-1">Siapa Anda Hari Ini?</h1>
        <p className="text-xs text-[#5a6e63] mt-1">
          Navigasi dan fitur akan menyesuaikan peran yang dipilih.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onSelectRole('umkm')}
          className="w-full glass-card rounded-3xl p-5 text-left flex items-center gap-4 shadow-sm hover:border-[#16A34A] active:scale-[0.99] transition-all"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center shrink-0">
            <Store className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-extrabold text-[#122019]">Pemilik UMKM Kuliner</h2>
            <p className="text-xs text-[#5a6e63] mt-0.5">
              Kelola 25 stok dapur, rencana belanja, tawarkan bahan berlebih &amp; kelola pesanan.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-[#16A34A] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onSelectRole('pembeli')}
          className="w-full glass-card rounded-3xl p-5 text-left flex items-center gap-4 shadow-sm hover:border-amber-500 active:scale-[0.99] transition-all"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-extrabold text-[#122019]">
              Mitra Pembeli (Peternak / Pengolah Kompos)
            </h2>
            <p className="text-xs text-[#5a6e63] mt-0.5">
              Cari bahan berlebih layak pakan ternak atau kompos di Marketplace &amp; ajukan pesanan.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-700 shrink-0" />
        </button>
      </div>
    </div>
  );
};
