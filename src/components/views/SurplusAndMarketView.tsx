import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Phone,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
} from 'lucide-react';
import {
  StockItem,
  SurplusCategory,
  SurplusCondition,
  SurplusListing,
  UserProfile,
  UserRole,
} from '../../types';
import { APP_IMAGES, formatRupiah } from '../../data/initialData';
import { IngredientVisual } from '../IngredientVisual';
import { ModalSheet } from '../ToastAndModals';

interface SurplusViewProps {
  stock: StockItem[];
  listings: SurplusListing[];
  user: UserProfile;
  preselectedStockId?: string | null;
  onClearPreselected?: () => void;
  onPublishOffer: (listing: Omit<SurplusListing, 'id'>) => void;
  onDeleteOffer: (id: string) => void;
  onOpenMarketplace: () => void;
}

const SAFETY_CHECK_LABELS: Record<SurplusCategory, string[]> = {
  'Pakan Ternak': [
    'Bebas jamur beracun, belatung liar, dan pembusukan berbahaya',
    'Bebas kontaminasi plastik, karet, logam, atau deterjen',
    'Tidak mengandung cabai/sambal pedas, garam tinggi, atau bumbu tajam',
  ],
  'Bahan Kompos': [
    'Bebas jamur berbahaya & kontaminasi bahan kimia beracun',
    'Bebas sampah anorganik (plastik, stiker buah, kaca, logam)',
    'Sudah dipilah dari minyak jelantah, lemak berlebih, dan daging busuk',
  ],
};

function isSpiceOrCondimentHazard(name: string, category: SurplusCategory): boolean {
  if (category !== 'Pakan Ternak') return false;
  const n = name.toLowerCase();
  return (
    n.includes('cabai') ||
    n.includes('saus sambal') ||
    n.includes('garam') ||
    n.includes('penyedap') ||
    n.includes('kecap')
  );
}

export const SurplusView: React.FC<SurplusViewProps> = ({
  stock,
  listings,
  user,
  preselectedStockId,
  onClearPreselected,
  onPublishOffer,
  onDeleteOffer,
  onOpenMarketplace,
}) => {
  const preselectedItem = preselectedStockId
    ? stock.find((s) => s.id === preselectedStockId) || null
    : null;

  const [modalOpen, setModalOpen] = useState(Boolean(preselectedItem));
  const [sourceStock, setSourceStock] = useState<StockItem | null>(preselectedItem);
  const [offerName, setOfferName] = useState(
    preselectedItem ? `${preselectedItem.name} Berlebih` : ''
  );
  const [offerQty, setOfferQty] = useState(preselectedItem ? String(preselectedItem.qty || 1) : '2');
  const [offerUnit, setOfferUnit] = useState(preselectedItem ? preselectedItem.unit : 'kg');
  const [offerPrice, setOfferPrice] = useState('0');
  const [offerCat, setOfferCat] = useState<SurplusCategory>('Pakan Ternak');
  const [offerCondition, setOfferCondition] = useState<SurplusCondition>(
    'Layak Pakan Ternak (Segar / Bersih)'
  );
  const [offerLocation, setOfferLocation] = useState(user.location);
  const [offerDesc, setOfferDesc] = useState('');
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);

  const candidates = useMemo(
    () => stock.filter((s) => s.qty > 0 && (s.expDays <= 3 || s.qty >= 5)),
    [stock]
  );

  const openMakeOffer = (s?: StockItem) => {
    const defaultCat: SurplusCategory =
      s && isSpiceOrCondimentHazard(s.name, 'Pakan Ternak') ? 'Bahan Kompos' : 'Pakan Ternak';
    setSourceStock(s || null);
    setOfferName(s ? `${s.name} Berlebih` : '');
    setOfferQty(s ? String(Math.max(0.5, s.qty)) : '2');
    setOfferUnit(s ? s.unit : 'kg');
    setOfferPrice('0');
    setOfferCat(defaultCat);
    setOfferCondition(
      defaultCat === 'Pakan Ternak'
        ? 'Layak Pakan Ternak (Segar / Bersih)'
        : 'Layak Bahan Kompos (Organik Terpilah)'
    );
    setOfferLocation(user.location);
    setOfferDesc(
      s
        ? `Bahan berlebih kondisi ${s.condition.toLowerCase()} dari dapur ${user.warung}, siap dimanfaatkan.`
        : ''
    );
    setChecks([false, false, false]);
    setModalOpen(true);
  };

  const closeOfferModal = () => {
    setModalOpen(false);
    setSourceStock(null);
    onClearPreselected?.();
  };

  const spiceHazard = isSpiceOrCondimentHazard(offerName, offerCat);
  const conditionBlocked = offerCondition === 'Rusak / Berjamur / Tercemar';
  const allChecksPassed = checks[0] && checks[1] && checks[2];
  const isEligible = !conditionBlocked && !spiceHazard && allChecksPassed;

  const activeCheckLabels = SAFETY_CHECK_LABELS[offerCat];

  const handleCategoryChange = (nextCat: SurplusCategory) => {
    setOfferCat(nextCat);
    if (offerCondition !== 'Rusak / Berjamur / Tercemar') {
      setOfferCondition(
        nextCat === 'Pakan Ternak'
          ? 'Layak Pakan Ternak (Segar / Bersih)'
          : 'Layak Bahan Kompos (Organik Terpilah)'
      );
    }
    setChecks([false, false, false]);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerName.trim() || !isEligible) return;
    const qty = Math.max(0.5, parseFloat(offerQty) || 1);
    const price = Math.max(0, parseInt(offerPrice, 10) || 0);

    onPublishOffer({
      name: offerName.trim(),
      seller: user.warung,
      sellerContact: user.phone,
      location: offerLocation.trim() || user.location,
      distanceKm: '0.2 km',
      qty,
      unit: offerUnit.trim() || 'kg',
      price,
      normalPrice: sourceStock?.price || Math.max(price, 10000),
      isFree: price === 0,
      condition: offerCondition,
      safetyVerified: true,
      safetyChecks: activeCheckLabels,
      expText: sourceStock
        ? sourceStock.expDays <= 1
          ? 'Hari ini'
          : `${sourceStock.expDays} hari`
        : 'Hari ini',
      pickupWindow: '15:00 - 19:00 WIB',
      category: offerCat,
      img: sourceStock?.img,
      desc:
        offerDesc.trim() ||
        `Bahan ${offerCondition.toLowerCase()} dari ${user.warung}, sudah lolos uji kelayakan.`,
    });
    closeOfferModal();
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="glass-banner rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
            Uji Kelayakan Sebelum Penawaran
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-[#14532D] mt-0.5">
            Penawaran Bahan Berlebih Aman &amp; Terpilah
          </h2>
          <p className="text-xs text-[#345344] mt-1 max-w-2xl">
            Setiap bahan berlebih wajib melewati pemeriksaan kondisi dan bebas kontaminasi sebelum
            disalurkan sebagai <strong>Pakan Ternak</strong> atau <strong>Bahan Kompos</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openMakeOffer()}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold whitespace-nowrap transition-colors"
          >
            + Tawarkan Bahan
          </button>
          <button
            type="button"
            onClick={onOpenMarketplace}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#14532D] hover:bg-[#16A34A] text-white text-xs font-bold whitespace-nowrap transition-colors"
          >
            Buka Marketplace
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Surplus Candidates from Stock */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#14532D]">
              Kandidat Bahan dari Inventori ({candidates.length})
            </h3>
          </div>
          <div className="space-y-2.5">
            {candidates.map((s) => (
              <div
                key={s.id}
                className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-amber-50">
                    <IngredientVisual name={s.name} img={s.img} categoryHint={s.category} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#122019] truncate">
                      {s.name}
                    </h4>
                    <p className="text-[11px] text-[#5a6e63] font-mono tabular-nums truncate">
                      {s.qty} {s.unit} · {s.condition} · Exp{' '}
                      {s.expiryDate ? `${s.expDays}h` : 'Tahan Lama'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openMakeOffer(s)}
                  className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-[11px] font-bold shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  Uji &amp; Tawarkan
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Active Listings */}
        <section className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#14532D]">Penawaran Terverifikasi Aktif</h3>
            <span className="text-xs font-mono font-bold text-[#16A34A] tabular-nums">
              {listings.length} Item
            </span>
          </div>

          <div className="space-y-2.5">
            {listings.map((m) => (
              <div
                key={m.id}
                className="glass-card rounded-2xl p-3.5 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-emerald-50">
                    <IngredientVisual name={m.name} img={m.img} categoryHint={m.category} />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#16A34A]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{m.category} · Lolos Uji Kelayakan</span>
                    </div>
                    <h4 className="text-xs font-extrabold text-[#122019] truncate">{m.name}</h4>
                    <p className="text-[11px] text-[#5a6e63] truncate">
                      {m.condition} · {m.location}
                    </p>
                    <p className="text-[11px] text-[#14532D] font-bold font-mono tabular-nums">
                      {m.isFree ? 'GRATIS' : formatRupiah(m.price)} ({m.qty} {m.unit})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteOffer(m.id)}
                  aria-label={`Hapus penawaran ${m.name}`}
                  className="w-9 h-9 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Create Offer + Mandatory Safety Screening Modal */}
      <ModalSheet
        open={modalOpen}
        onClose={closeOfferModal}
        title="Buat Penawaran & Uji Kelayakan"
      >
        <form onSubmit={handlePublish} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Nama Bahan</label>
            <input
              type="text"
              required
              value={offerName}
              onChange={(e) => setOfferName(e.target.value)}
              placeholder="Contoh: Potongan Kol & Sayur Hijau"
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
                value={offerQty}
                onChange={(e) => setOfferQty(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Satuan</label>
              <input
                type="text"
                required
                value={offerUnit}
                onChange={(e) => setOfferUnit(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Harga (0=Gratis)</label>
              <input
                type="number"
                min="0"
                required
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">
                Kategori Pemanfaatan
              </label>
              <select
                value={offerCat}
                onChange={(e) => handleCategoryChange(e.target.value as SurplusCategory)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              >
                <option value="Pakan Ternak">Pakan Ternak</option>
                <option value="Bahan Kompos">Bahan Kompos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">
                Lokasi Pengambilan
              </label>
              <input
                type="text"
                required
                value={offerLocation}
                onChange={(e) => setOfferLocation(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">
              Pemeriksaan Kondisi Bahan
            </label>
            <select
              value={offerCondition}
              onChange={(e) => setOfferCondition(e.target.value as SurplusCondition)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
            >
              <option value="Layak Pakan Ternak (Segar / Bersih)">
                Layak Pakan Ternak (Segar / Bersih)
              </option>
              <option value="Layak Bahan Kompos (Organik Terpilah)">
                Layak Bahan Kompos (Organik Terpilah)
              </option>
              <option value="Rusak / Berjamur / Tercemar">
                Rusak / Berjamur / Tercemar (Tidak Layak)
              </option>
            </select>
          </div>

          {/* Mandatory Safety Screening Checklist */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="text-xs font-extrabold text-[#14532D] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>Checklist Kelayakan ({offerCat})</span>
            </p>
            {activeCheckLabels.map((label, idx) => (
              <label
                key={label}
                className="flex items-start gap-2.5 text-[11px] text-[#345344] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checks[idx]}
                  onChange={(e) => {
                    const next: [boolean, boolean, boolean] = [...checks] as [
                      boolean,
                      boolean,
                      boolean,
                    ];
                    next[idx] = e.target.checked;
                    setChecks(next);
                  }}
                  className="mt-0.5 w-4 h-4 rounded text-[#16A34A] focus:ring-emerald-600"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {(conditionBlocked || spiceHazard) && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Bahan Tidak Memenuhi Syarat Penawaran</p>
                <p className="mt-0.5">
                  {conditionBlocked
                    ? 'Bahan yang berjamur, busuk berbahaya, atau tercemar tidak dapat ditawarkan ke Marketplace demi keamanan ternak & kualitas kompos.'
                    : 'Bahan pedas/berbumbu tajam (cabai, saus sambal, garam, kecap) tidak aman untuk Pakan Ternak. Ubah kategori ke Bahan Kompos jika organik terpilah.'}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#14532D] mb-1">Deskripsi</label>
            <textarea
              rows={2}
              value={offerDesc}
              onChange={(e) => setOfferDesc(e.target.value)}
              placeholder="Jelaskan kondisi bahan, waktu pengambilan, dan wadah..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-[#16A34A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!isEligible}
            className={`w-full min-h-[44px] py-3 rounded-full text-xs font-bold shadow-sm transition-colors ${
              isEligible
                ? 'bg-[#16A34A] hover:bg-[#14532D] text-white'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isEligible
              ? 'Lolos Uji Kelayakan · Terbitkan Penawaran'
              : 'Lengkapi Pemeriksaan Kelayakan untuk Menerbitkan'}
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};

interface MarketplaceViewProps {
  listings: SurplusListing[];
  role: UserRole;
  userName: string;
  onRequestPickup: (
    listing: SurplusListing,
    buyerName: string,
    buyerRoleLabel: 'Peternak' | 'Pengolah Kompos',
    qty: number
  ) => void;
  onGoToCreateOffer: () => void;
}

const MARKET_CATEGORIES: Array<'Semua' | SurplusCategory> = [
  'Semua',
  'Pakan Ternak',
  'Bahan Kompos',
];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  listings,
  role,
  userName,
  onRequestPickup,
  onGoToCreateOffer,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Semua' | SurplusCategory>('Semua');
  const [priceFilter, setPriceFilter] = useState<'semua' | 'gratis' | 'berbayar'>('semua');
  const [detailItem, setDetailItem] = useState<SurplusListing | null>(null);
  const [orderModalItem, setOrderModalItem] = useState<SurplusListing | null>(null);
  const [buyerInput, setBuyerInput] = useState(
    role === 'pembeli' ? 'Peternakan Ayam Pak Joko' : userName
  );
  const [buyerType, setBuyerType] = useState<'Peternak' | 'Pengolah Kompos'>('Peternak');
  const [qtyInput, setQtyInput] = useState('1');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((m) => {
      const matchCat = category === 'Semua' || m.category === category;
      const matchPrice =
        priceFilter === 'semua' ||
        (priceFilter === 'gratis' && m.isFree) ||
        (priceFilter === 'berbayar' && !m.isFree);
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.seller.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return matchCat && matchPrice && matchSearch;
    });
  }, [listings, search, category, priceFilter]);

  const startOrder = (item: SurplusListing) => {
    setDetailItem(null);
    const defaultRole: 'Peternak' | 'Pengolah Kompos' =
      item.category === 'Bahan Kompos' ? 'Pengolah Kompos' : 'Peternak';
    setBuyerType(defaultRole);
    setBuyerInput(
      defaultRole === 'Peternak' ? 'Peternakan Ayam Pak Joko' : 'Kompos Mandiri Sejahtera'
    );
    setQtyInput(String(Math.min(2, item.qty)));
    setOrderModalItem(item);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderModalItem || !buyerInput.trim()) return;
    const qty = Math.min(orderModalItem.qty, Math.max(0.5, parseFloat(qtyInput) || 1));
    onRequestPickup(orderModalItem, buyerInput.trim(), buyerType, qty);
    setOrderModalItem(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Impact Banner */}
      <section className="glass-banner rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
            Marketplace Sirkular · UMKM × Peternak &amp; Pengolah Kompos
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#122019] leading-snug">
            Salurkan Bahan Berlebih Layak ke Mitra Sekitar
          </h2>
          <p className="text-xs text-[#345344] leading-relaxed">
            Seluruh penawaran sudah melalui uji kondisi dan pemilahan dapur untuk memastikan aman
            bagi pakan ternak maupun bahan baku kompos organik.
          </p>
        </div>
        {role === 'umkm' && (
          <button
            type="button"
            onClick={onGoToCreateOffer}
            className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Tawarkan Bahan Berlebih</span>
          </button>
        )}
      </section>

      {/* Search & Filter Tabs */}
      <div className="space-y-3">
        <div className="flex items-center h-11 bg-white/90 rounded-full px-4 border border-white shadow-xs">
          <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pakan ternak, bahan kompos, lokasi, atau penjual..."
            aria-label="Cari di Marketplace"
            className="w-full bg-transparent border-0 p-0 text-xs sm:text-sm text-[#122019] placeholder:text-slate-400 focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {MARKET_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-[#14532D] text-white'
                    : 'bg-white/85 text-[#5a6e63] hover:bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: 'semua' as const, label: 'Semua Harga' },
              { id: 'gratis' as const, label: 'Gratis' },
              { id: 'berbayar' as const, label: 'Berbayar Hemat' },
            ].map((pf) => (
              <button
                key={pf.id}
                type="button"
                onClick={() => setPriceFilter(pf.id)}
                className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors ${
                  priceFilter === pf.id
                    ? 'bg-slate-800 text-white'
                    : 'bg-white/85 text-[#5a6e63] hover:bg-white'
                }`}
              >
                {pf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center flex flex-col items-center gap-2">
          <Store className="w-10 h-10 text-slate-300" />
          <p className="text-sm font-bold text-[#122019]">Penawaran tidak ditemukan</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('Semua');
              setPriceFilter('semua');
            }}
            className="mt-1 px-4 py-2 rounded-full bg-emerald-50 text-[#16A34A] text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="glass-card rounded-3xl p-4 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="flex gap-3.5">
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 bg-emerald-50 text-left"
                >
                  <IngredientVisual name={item.name} img={item.img} categoryHint={item.category} />
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#14532D] truncate">{item.category}</span>
                    <span className="font-mono font-extrabold text-[#16A34A] shrink-0 tabular-nums">
                      {item.isFree ? 'GRATIS' : formatRupiah(item.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="text-left w-full"
                  >
                    <h3 className="text-sm font-extrabold text-[#122019] truncate hover:text-[#16A34A] transition-colors">
                      {item.name}
                    </h3>
                  </button>

                  <p className="text-[11px] font-mono font-bold text-[#345344] tabular-nums">
                    Jumlah: {item.qty} {item.unit}
                  </p>
                  <p className="text-[11px] text-[#16A34A] font-semibold flex items-center gap-1 truncate">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.condition}</span>
                  </p>
                  <p className="text-[11px] text-[#5a6e63] flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 text-[#16A34A] shrink-0" />
                    <span className="truncate">
                      {item.seller} · {item.location} ({item.distanceKm})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="text-xs font-bold text-[#14532D] hover:text-[#16A34A] whitespace-nowrap"
                >
                  Lihat Detail Penawaran
                </button>
                <button
                  type="button"
                  onClick={() => startOrder(item)}
                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  Ajukan Pesanan
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Educational Impact Footer Card */}
      <section className="glass-card rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#14532D] flex items-center justify-center shrink-0">
          <Globe className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-[#122019]">Ekosistem Sirkular UMKM</h4>
          <p className="text-[11px] text-[#5a6e63] mt-0.5">
            Menghubungkan warung &amp; UMKM kuliner dengan peternak serta pengolah kompos terverifikasi.
          </p>
        </div>
      </section>

      {/* Offer Detail Modal */}
      <ModalSheet
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title="Detail Penawaran Bahan Berlebih"
      >
        {detailItem && (
          <div className="space-y-4">
            <div className="w-full h-44 rounded-2xl overflow-hidden bg-emerald-50">
              <IngredientVisual
                name={detailItem.name}
                img={detailItem.img}
                categoryHint={detailItem.category}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#16A34A]">{detailItem.category}</span>
                <span className="text-amber-700 font-mono">Ambil: {detailItem.pickupWindow}</span>
              </div>
              <h4 className="text-base font-extrabold text-[#122019]">{detailItem.name}</h4>
              <p className="text-xs text-[#345344] leading-relaxed">{detailItem.desc}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 space-y-2 text-xs">
              <p className="font-bold text-[#14532D]">Informasi Penjual &amp; Pengambilan</p>
              <p className="text-[#122019] font-semibold flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>{detailItem.seller}</span>
              </p>
              <p className="text-[#5a6e63] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>
                  {detailItem.location} ({detailItem.distanceKm})
                </span>
              </p>
              <p className="text-[#5a6e63] font-mono flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>{detailItem.sellerContact}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/70 space-y-1.5 text-xs">
              <p className="font-bold text-[#14532D] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                <span>Kondisi: {detailItem.condition}</span>
              </p>
              <ul className="space-y-1 text-[11px] text-[#345344]">
                {detailItem.safetyChecks.map((c) => (
                  <li key={c} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#5a6e63]">Harga Penawaran</p>
                <p className="text-base font-extrabold text-[#16A34A] font-mono tabular-nums">
                  {detailItem.isFree ? 'GRATIS' : formatRupiah(detailItem.price)}
                </p>
              </div>
              <p className="text-xs font-bold text-[#14532D] font-mono tabular-nums">
                Tersedia: {detailItem.qty} {detailItem.unit}
              </p>
            </div>

            <button
              type="button"
              onClick={() => startOrder(detailItem)}
              className="w-full min-h-[44px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-sm transition-colors"
            >
              Ajukan Pesanan Sekarang
            </button>
          </div>
        )}
      </ModalSheet>

      {/* Request Pickup Form Modal */}
      <ModalSheet
        open={!!orderModalItem}
        onClose={() => setOrderModalItem(null)}
        title="Ajukan Pesanan Bahan Berlebih"
      >
        {orderModalItem && (
          <form onSubmit={handleOrderSubmit} className="space-y-3">
            <div className="p-3 rounded-2xl bg-emerald-50/70 text-xs">
              <p className="font-bold text-[#122019]">{orderModalItem.name}</p>
              <p className="text-[#5a6e63] mt-0.5">
                Penjual: {orderModalItem.seller} · Maks {orderModalItem.qty} {orderModalItem.unit}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">Peran Pemesan</label>
              <select
                value={buyerType}
                onChange={(e) =>
                  setBuyerType(e.target.value as 'Peternak' | 'Pengolah Kompos')
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              >
                <option value="Peternak">Peternak (Unggas / Lele / Maggot BSF)</option>
                <option value="Pengolah Kompos">Pengolah Kompos / Bank Sampah Organik</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">
                Nama Pembeli / Mitra Usaha
              </label>
              <input
                type="text"
                required
                value={buyerInput}
                onChange={(e) => setBuyerInput(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#16A34A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14532D] mb-1">
                Jumlah Pesanan ({orderModalItem.unit})
              </label>
              <input
                type="number"
                min="0.5"
                max={orderModalItem.qty}
                step="0.5"
                required
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono focus:border-[#16A34A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] py-3 rounded-full bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-bold shadow-sm transition-colors"
            >
              Kirim Ajukan Pesanan
            </button>
          </form>
        )}
      </ModalSheet>
    </div>
  );
};
