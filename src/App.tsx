import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bell, CheckCircle2, ShoppingBag } from 'lucide-react';
import {
  ActivityLogItem,
  AppSettings,
  ConfirmDialogState,
  NotificationItem,
  OrderItem,
  ShoppingItem,
  StockItem,
  SurplusListing,
  ToastMessage,
  UserProfile,
  UserRole,
  ViewId,
} from './types';
import {
  computeStockStatus,
  INITIAL_ACTIVITIES,
  INITIAL_MARKETPLACE,
  INITIAL_ORDERS,
  INITIAL_SHOPPING,
  INITIAL_STOCK,
  INITIAL_USER,
  isExpiringSoon,
} from './data/initialData';
import { AppShell } from './components/AppShell';
import { ConfirmDialog, ModalSheet, ToastStack } from './components/ToastAndModals';
import { DashboardView } from './components/views/DashboardView';
import { StokView } from './components/views/StokView';
import { BelanjaView } from './components/views/BelanjaView';
import { MarketplaceView, SurplusView } from './components/views/SurplusAndMarketView';
import { PesananView, QrVerifikasiView } from './components/views/PesananAndQrView';
import { LaporanView } from './components/views/LaporanView';
import { AuthFlowView, ProfilView } from './components/views/ProfilAndAuthViews';

const STORAGE_KEY = 'warungcermat_state_v2';

interface PersistedState {
  stock: StockItem[];
  shopping: ShoppingItem[];
  marketplace: SurplusListing[];
  orders: OrderItem[];
  activities: ActivityLogItem[];
  user: UserProfile;
  settings: AppSettings;
  role: UserRole;
}

function loadSavedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.stock) || !Array.isArray(parsed.orders)) return null;
    return {
      stock: parsed.stock,
      shopping: Array.isArray(parsed.shopping) ? parsed.shopping : INITIAL_SHOPPING,
      marketplace: Array.isArray(parsed.marketplace) ? parsed.marketplace : INITIAL_MARKETPLACE,
      orders: parsed.orders,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
      user: parsed.user || INITIAL_USER,
      settings: parsed.settings || { notifKritis: true, notifExp: true },
      role: parsed.role === 'pembeli' ? 'pembeli' : 'umkm',
    };
  } catch {
    return null;
  }
}

function nowTimeLabel(): string {
  try {
    return (
      new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date()) + ' WIB'
    );
  } catch {
    return 'Baru saja';
  }
}

export default function App() {
  const initial = loadSavedState();

  const [currentView, setCurrentView] = useState<ViewId>('dashboard');
  const [history, setHistory] = useState<ViewId[]>([]);
  const [role, setRole] = useState<UserRole>(initial?.role || 'umkm');
  const [user, setUser] = useState<UserProfile>(initial?.user || INITIAL_USER);
  const [settings, setSettings] = useState<AppSettings>(
    initial?.settings || { notifKritis: true, notifExp: true }
  );

  const [stock, setStock] = useState<StockItem[]>(initial?.stock || INITIAL_STOCK);
  const [shopping, setShopping] = useState<ShoppingItem[]>(initial?.shopping || INITIAL_SHOPPING);
  const [marketplace, setMarketplace] = useState<SurplusListing[]>(
    initial?.marketplace || INITIAL_MARKETPLACE
  );
  const [orders, setOrders] = useState<OrderItem[]>(initial?.orders || INITIAL_ORDERS);
  const [activities, setActivities] = useState<ActivityLogItem[]>(
    initial?.activities || INITIAL_ACTIVITIES
  );

  const [activeQrOrderId, setActiveQrOrderId] = useState<string>(
    (initial?.orders || INITIAL_ORDERS)[2]?.id || 'ORD-0920'
  );
  const [stokInitialSearch, setStokInitialSearch] = useState('');
  const [preselectedSurplusId, setPreselectedSurplusId] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        stock,
        shopping,
        marketplace,
        orders,
        activities,
        user,
        settings,
        role,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [stock, shopping, marketplace, orders, activities, user, settings, role]);

  const appendActivity = useCallback(
    (title: string, detail: string, tone: ActivityLogItem['tone'] = 'emerald') => {
      setActivities((prev) => [
        {
          id: 'act-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          title,
          detail,
          time: nowTimeLabel(),
          tone,
        },
        ...prev.slice(0, 14),
      ]);
    },
    []
  );

  const notify = useCallback(
    (title: string, message: string, tone: ToastMessage['tone'] = 'emerald') => {
      const id = 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
      setToasts((prev) => [{ id, title, message, tone }, ...prev.slice(0, 2)]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

  const navigate = useCallback(
    (view: ViewId, pushHistory = true) => {
      if (
        pushHistory &&
        view !== currentView &&
        !['onboarding', 'login', 'role'].includes(currentView)
      ) {
        setHistory((prev) => [...prev, currentView]);
      }
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentView]
  );

  const handleBack = useCallback(() => {
    if (currentView === 'qr-verifikasi') {
      setHistory((prev) => prev.filter((v) => v !== 'qr-verifikasi'));
      setCurrentView('pesanan');
      return;
    }
    if (history.length > 0) {
      const prevView = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setCurrentView(prevView);
    } else {
      setCurrentView(role === 'umkm' ? 'dashboard' : 'marketplace');
    }
  }, [currentView, history, role]);

  // Stock handlers
  const handleAddStock = (item: Omit<StockItem, 'id' | 'history'>) => {
    const newItem: StockItem = {
      ...item,
      id: 's-' + Date.now(),
      history: [`${nowTimeLabel()} - Stok Awal (+${item.qty} ${item.unit})`],
    };
    setStock((prev) => [newItem, ...prev]);
    appendActivity('Bahan Baru Ditambahkan', `${item.name} (+${item.qty} ${item.unit})`, 'emerald');
    notify('Bahan Ditambahkan', `${item.name} masuk ke inventori dapur`, 'emerald');
  };

  const handleUpdateStock = (updated: StockItem) => {
    setStock((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    appendActivity('Data Bahan Diperbarui', `${updated.name} (${updated.qty} ${updated.unit})`, 'sky');
    notify('Stok Diperbarui', `${updated.name} berhasil disimpan`, 'emerald');
  };

  const handleDeleteStock = (id: string) => {
    const target = stock.find((s) => s.id === id);
    setConfirmDialog({
      title: 'Hapus Bahan?',
      message: `Yakin ingin menghapus ${target?.name || 'bahan ini'} dari daftar stok?`,
      confirmText: 'Hapus',
      tone: 'rose',
      onConfirm: () => {
        setStock((prev) => prev.filter((s) => s.id !== id));
        appendActivity('Bahan Dihapus', `${target?.name || 'Item'} dihapus dari inventori`, 'rose');
        notify('Bahan Dihapus', `${target?.name || 'Item'} dihapus dari stok`, 'rose');
      },
    });
  };

  const handleAdjustQty = (id: string, delta: number) => {
    const target = stock.find((s) => s.id === id);
    if (!target) return;
    const nextQty = Math.max(0, +(target.qty + delta).toFixed(1));
    if (nextQty === target.qty) return;

    const entry =
      delta > 0
        ? `${nowTimeLabel()} - Stok Masuk (+${delta} ${target.unit})`
        : `${nowTimeLabel()} - Stok Keluar (${delta} ${target.unit})`;

    setStock((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, qty: nextQty, history: [entry, ...s.history] } : s
      )
    );
    appendActivity(
      delta > 0 ? 'Stok Masuk' : 'Stok Keluar',
      `${target.name}: ${delta > 0 ? '+' : ''}${delta} ${target.unit} (sisa ${nextQty} ${target.unit})`,
      delta > 0 ? 'emerald' : 'amber'
    );
    notify(
      delta > 0 ? 'Stok Masuk' : 'Stok Keluar',
      `${target.name}: ${nextQty} ${target.unit}`,
      delta > 0 ? 'emerald' : 'amber'
    );
  };

  const handleRestokToBelanja = (item: StockItem) => {
    const suggestedQty = Math.max(1, Math.ceil(item.minQty * 1.5 - item.qty));
    setShopping((prev) => {
      const existing = prev.find(
        (b) => b.name.toLowerCase() === item.name.toLowerCase() && !b.bought
      );
      if (existing) {
        return prev.map((b) =>
          b.id === existing.id ? { ...b, qty: b.qty + suggestedQty } : b
        );
      }
      return [
        {
          id: 'b-' + Date.now(),
          name: item.name,
          qty: suggestedQty,
          unit: item.unit,
          estPrice: item.price,
          bought: false,
          tag: 'Restok Kritis',
          vendor: 'Pasar Induk',
          img: item.img,
        },
        ...prev,
      ];
    });
    appendActivity(
      'Masuk Rencana Belanja',
      `${item.name} (+${suggestedQty} ${item.unit}) dijadwalkan`,
      'sky'
    );
    notify(
      'Masuk Rencana Belanja',
      `${item.name} (+${suggestedQty} ${item.unit}) ditambahkan`,
      'emerald'
    );
    navigate('belanja');
  };

  // Route to Surplus screen with safety-screening modal open instead of bypassing checks
  const handlePublishSurplusFromStock = (item: StockItem) => {
    setPreselectedSurplusId(item.id);
    navigate('surplus');
  };

  // Shopping handlers
  const handleToggleBought = (id: string) => {
    setShopping((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bought: !item.bought } : item))
    );
  };

  const handleToggleAllShopping = (bought: boolean) => {
    setShopping((prev) => prev.map((item) => ({ ...item, bought })));
  };

  const handleAdjustShoppingQty = (id: string, delta: number) => {
    setShopping((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(0.5, +(item.qty + delta).toFixed(1)) } : item
      )
    );
  };

  const handleAddShoppingItem = (item: Omit<ShoppingItem, 'id' | 'bought'>) => {
    setShopping((prev) => [{ ...item, id: 'b-' + Date.now(), bought: false }, ...prev]);
    appendActivity('Rencana Belanja Baru', `${item.name} (${item.qty} ${item.unit})`, 'sky');
    notify('Kebutuhan Ditambahkan', item.name, 'emerald');
  };

  const handleUpdateShoppingItem = (updated: ShoppingItem) => {
    setShopping((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    notify('Kebutuhan Diperbarui', updated.name, 'emerald');
  };

  const handleDeleteShoppingItem = (id: string) => {
    setConfirmDialog({
      title: 'Hapus Kebutuhan?',
      message: 'Item ini akan dihapus dari daftar rencana belanja.',
      confirmText: 'Hapus',
      tone: 'rose',
      onConfirm: () => {
        setShopping((prev) => prev.filter((b) => b.id !== id));
        notify('Item Dihapus', 'Daftar belanja diperbarui', 'rose');
      },
    });
  };

  const handleCompleteShoppingToStock = () => {
    const boughtItems = shopping.filter((b) => b.bought);
    const itemsToApply = boughtItems.length > 0 ? boughtItems : shopping;
    if (itemsToApply.length === 0) return;

    setStock((prev) => {
      const next = [...prev];
      for (const b of itemsToApply) {
        const idx = next.findIndex((s) =>
          s.name.toLowerCase().includes(b.name.toLowerCase()) ||
          b.name.toLowerCase().includes(s.name.toLowerCase())
        );
        if (idx >= 0) {
          const existing = next[idx];
          next[idx] = {
            ...existing,
            qty: +(existing.qty + b.qty).toFixed(1),
            expDays: Math.max(existing.expDays, 5),
            condition: 'Segar',
            history: [`${nowTimeLabel()} - Belanja Masuk (+${b.qty} ${b.unit})`, ...existing.history],
          };
        } else {
          next.unshift({
            id: 's-' + Date.now() + '-' + b.id,
            name: b.name,
            category: 'Bahan Pokok',
            qty: b.qty,
            minQty: 2,
            unit: b.unit,
            price: b.estPrice,
            dateIn: new Date().toISOString().slice(0, 10),
            expiryDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            expDays: 7,
            condition: 'Segar',
            img: b.img,
            history: [`${nowTimeLabel()} - Belanja Masuk (+${b.qty} ${b.unit})`],
          });
        }
      }
      return next;
    });

    setShopping((prev) => (boughtItems.length > 0 ? prev.filter((b) => !b.bought) : []));
    appendActivity(
      'Belanja Masuk Inventori',
      `${itemsToApply.length} bahan belanja ditambahkan ke stok dapur`,
      'emerald'
    );
    notify(
      'Stok Diperbarui',
      `${itemsToApply.length} bahan belanja dimasukkan ke gudang stok`,
      'emerald'
    );
    navigate('stok');
  };

  // Marketplace & Surplus handlers
  const handlePublishOffer = (listing: Omit<SurplusListing, 'id'>) => {
    setMarketplace((prev) => [{ ...listing, id: 'm-' + Date.now() }, ...prev]);
    appendActivity(
      'Penawaran Surplus Terbit',
      `${listing.name} (${listing.qty} ${listing.unit}) lolos uji kelayakan ${listing.category}`,
      'emerald'
    );
    notify('Penawaran Terbit', `${listing.name} tampil di Marketplace`, 'emerald');
  };

  const handleDeleteOffer = (id: string) => {
    setConfirmDialog({
      title: 'Hapus Penawaran?',
      message: 'Penawaran ini akan dihapus dari Marketplace.',
      confirmText: 'Hapus',
      tone: 'rose',
      onConfirm: () => {
        setMarketplace((prev) => prev.filter((m) => m.id !== id));
        notify('Penawaran Dihapus', 'Item dihapus dari daftar Marketplace', 'rose');
      },
    });
  };

  const handleRequestPickup = (
    listing: SurplusListing,
    buyerName: string,
    buyerRoleLabel: 'Peternak' | 'Pengolah Kompos',
    qty: number
  ) => {
    const ordNum = Math.floor(930 + Math.random() * 60);
    const newId = `ORD-${ordNum}`;
    const today = new Date().toISOString().slice(0, 10);
    const newOrder: OrderItem = {
      id: newId,
      product: listing.name,
      categoryLabel: listing.category,
      seller: listing.seller,
      buyer: buyerName,
      buyerRoleLabel,
      buyerVerified: true,
      qty,
      unit: listing.unit,
      total: listing.isFree ? 0 : qty * listing.price,
      isFreeMitra: listing.isFree,
      status: 'Menunggu',
      orderDate: today,
      time: listing.pickupWindow,
      pickupLocation: `${listing.seller}, ${listing.location}`,
      driverName: buyerName,
      driverVehicle: 'Kurir Mitra Terdaftar',
      qrCode: `WC-${ordNum}-SURPLUS`,
      img: listing.img,
      direction: role === 'pembeli' ? 'keluar' : 'masuk',
    };
    setOrders((prev) => [newOrder, ...prev]);
    appendActivity(
      'Pesanan Baru Diajukan',
      `#${newId} ${listing.name} (${qty} ${listing.unit}) oleh ${buyerName}`,
      'sky'
    );
    notify('Pengajuan Terkirim', `Pesanan #${newId} menunggu konfirmasi`, 'emerald');
    navigate('pesanan');
  };

  // Order & QR handlers
  const handleApproveOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: 'Disetujui' } : o))
    );
    appendActivity('Pesanan Disetujui', `#${id} siap diambil oleh mitra pembeli`, 'emerald');
    notify('Pesanan Disetujui', `#${id} siap diserahkan ke mitra penjemput`, 'emerald');
  };

  const handleRejectOrder = (id: string) => {
    setConfirmDialog({
      title: 'Batalkan Pesanan?',
      message: `Pesanan #${id} akan diubah statusnya menjadi Dibatalkan.`,
      confirmText: 'Batalkan Pesanan',
      tone: 'rose',
      onConfirm: () => {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...o, status: 'Dibatalkan' } : o))
        );
        appendActivity('Pesanan Dibatalkan', `#${id} dibatalkan`, 'rose');
        notify('Pesanan Dibatalkan', `#${id} dibatalkan`, 'rose');
      },
    });
  };

  const handleOpenQrVerification = (order: OrderItem) => {
    setActiveQrOrderId(order.id);
    navigate('qr-verifikasi');
  };

  const handleConfirmHandover = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Selesai' } : o))
    );
    appendActivity(
      'Pesanan Selesai',
      `Serah terima #${orderId} selesai & masuk laporan efisiensi`,
      'emerald'
    );
    notify(
      'Serah Terima Selesai',
      `Pesanan #${orderId} berhasil diverifikasi & selesai`,
      'emerald'
    );
  };

  const handleResetDemo = () => {
    setConfirmDialog({
      title: 'Reset Data Simulasi DEMO?',
      message:
        'Semua perubahan stok, belanja, penawaran surplus, pesanan, dan profil akan dikembalikan ke data contoh awal di browser ini.',
      confirmText: 'Reset Data DEMO',
      tone: 'rose',
      onConfirm: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage removal errors
        }
        setStock(INITIAL_STOCK);
        setShopping(INITIAL_SHOPPING);
        setMarketplace(INITIAL_MARKETPLACE);
        setOrders(INITIAL_ORDERS);
        setActivities(INITIAL_ACTIVITIES);
        setUser(INITIAL_USER);
        setSettings({ notifKritis: true, notifExp: true });
        setRole('umkm');
        setHistory([]);
        setCurrentView('dashboard');
        notify('Data DEMO Direset', 'Inventori 25 bahan dan simulasi dikembalikan ke awal', 'emerald');
      },
    });
  };

  const liveNotifications = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];

    if (settings.notifKritis) {
      const outItems = stock.filter((s) => computeStockStatus(s) === 'Habis');
      const lowItems = stock.filter((s) => computeStockStatus(s) === 'Hampir Habis');

      if (outItems.length > 0) {
        list.push({
          id: 'notif-habis',
          title: `${outItems.length} Bahan Stok Habis`,
          desc: `${outItems
            .slice(0, 3)
            .map((i) => i.name)
            .join(', ')}${outItems.length > 3 ? ` +${outItems.length - 3} lainnya` : ''} perlu segera dibeli.`,
          tone: 'rose',
          target: 'stok',
        });
      }

      if (lowItems.length > 0) {
        list.push({
          id: 'notif-hampir',
          title: `${lowItems.length} Bahan Hampir Habis`,
          desc: `${lowItems
            .slice(0, 3)
            .map((i) => `${i.name} (${i.qty} ${i.unit})`)
            .join(', ')} menyentuh batas minimum.`,
          tone: 'amber',
          target: 'stok',
        });
      }
    }

    if (settings.notifExp) {
      const expItems = stock.filter((s) => isExpiringSoon(s));
      if (expItems.length > 0) {
        list.push({
          id: 'notif-exp',
          title: `${expItems.length} Bahan Mendekati Kedaluwarsa`,
          desc: `${expItems
            .slice(0, 3)
            .map((i) => i.name)
            .join(', ')} sebaiknya segera diolah atau dialihkan ke Bahan Berlebih.`,
          tone: 'amber',
          target: 'surplus',
        });
      }
    }

    const pendingOrders = orders.filter((o) => o.status === 'Menunggu');
    if (pendingOrders.length > 0) {
      list.push({
        id: 'notif-orders',
        title: `${pendingOrders.length} Pesanan Menunggu Konfirmasi`,
        desc: `Pengajuan terbaru: #${pendingOrders[0].id} ${pendingOrders[0].product} dari ${pendingOrders[0].buyer}.`,
        tone: 'emerald',
        target: 'pesanan',
      });
    }

    return list;
  }, [stock, orders, settings]);

  const activeQrOrder =
    orders.find((o) => o.id === activeQrOrderId) || orders[0] || INITIAL_ORDERS[2];

  const shoppingPendingCount = shopping.filter((b) => !b.bought).length;
  const ordersPendingCount = orders.filter((o) => o.status === 'Menunggu').length;

  return (
    <>
      <AppShell
        currentView={currentView}
        role={role}
        user={user}
        notifCount={liveNotifications.length}
        shoppingPendingCount={shoppingPendingCount}
        ordersPendingCount={ordersPendingCount}
        surplusCount={marketplace.length}
        onNavigate={navigate}
        onBack={handleBack}
        onOpenNotifications={() => setNotifOpen(true)}
        onSwitchRole={() => navigate('role', false)}
      >
        {currentView === 'dashboard' && (
          <DashboardView
            user={user}
            stock={stock}
            shopping={shopping}
            marketplace={marketplace}
            orders={orders}
            activities={activities}
            notifCount={liveNotifications.length}
            onNavigate={navigate}
            onSearchStock={(q) => setStokInitialSearch(q)}
            onQuickRestok={handleRestokToBelanja}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        )}

        {currentView === 'stok' && (
          <StokView
            stock={stock}
            initialSearch={stokInitialSearch}
            onAddStock={handleAddStock}
            onUpdateStock={handleUpdateStock}
            onDeleteStock={handleDeleteStock}
            onAdjustQty={handleAdjustQty}
            onRestokToBelanja={handleRestokToBelanja}
            onPublishSurplus={handlePublishSurplusFromStock}
          />
        )}

        {currentView === 'belanja' && (
          <BelanjaView
            items={shopping}
            onToggleBought={handleToggleBought}
            onToggleAll={handleToggleAllShopping}
            onAdjustQty={handleAdjustShoppingQty}
            onAddItem={handleAddShoppingItem}
            onUpdateItem={handleUpdateShoppingItem}
            onDeleteItem={handleDeleteShoppingItem}
            onCompleteToStock={handleCompleteShoppingToStock}
          />
        )}

        {currentView === 'surplus' && (
          <SurplusView
            stock={stock}
            listings={marketplace}
            user={user}
            preselectedStockId={preselectedSurplusId}
            onClearPreselected={() => setPreselectedSurplusId(null)}
            onPublishOffer={handlePublishOffer}
            onDeleteOffer={handleDeleteOffer}
            onOpenMarketplace={() => navigate('marketplace')}
          />
        )}

        {currentView === 'marketplace' && (
          <MarketplaceView
            listings={marketplace}
            role={role}
            userName={user.name}
            onRequestPickup={handleRequestPickup}
            onGoToCreateOffer={() => navigate('surplus')}
          />
        )}

        {currentView === 'pesanan' && (
          <PesananView
            orders={orders}
            role={role}
            onApproveOrder={handleApproveOrder}
            onRejectOrder={handleRejectOrder}
            onCompleteOrderDirect={handleConfirmHandover}
            onOpenQrVerification={handleOpenQrVerification}
          />
        )}

        {currentView === 'qr-verifikasi' && activeQrOrder && (
          <QrVerifikasiView
            order={activeQrOrder}
            onConfirmHandover={handleConfirmHandover}
            onNotify={notify}
            onBack={handleBack}
          />
        )}

        {currentView === 'laporan' && (
          <LaporanView
            stock={stock}
            shopping={shopping}
            marketplace={marketplace}
            orders={orders}
            activities={activities}
            onRestokToBelanja={handleRestokToBelanja}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}

        {currentView === 'profil' && (
          <ProfilView
            user={user}
            role={role}
            settings={settings}
            stock={stock}
            onUpdateUser={(next) => {
              setUser(next);
              notify('Profil Disimpan', 'Data usaha berhasil diperbarui', 'emerald');
            }}
            onToggleSetting={(key) => {
              setSettings((prev) => {
                const nextVal = !prev[key];
                notify(
                  'Pengaturan Disimpan',
                  `${key === 'notifKritis' ? 'Notifikasi Stok Kritis' : 'Pengingat H-1'} ${
                    nextVal ? 'Aktif' : 'Nonaktif'
                  }`,
                  nextVal ? 'emerald' : 'amber'
                );
                return { ...prev, [key]: nextVal };
              });
            }}
            onSwitchRole={() => navigate('role', false)}
            onResetDemo={handleResetDemo}
            onLogout={() => {
              setConfirmDialog({
                title: 'Keluar Aplikasi?',
                message: 'Anda akan diarahkan ke halaman masuk WarungCermat.',
                confirmText: 'Keluar',
                tone: 'rose',
                onConfirm: () => {
                  setHistory([]);
                  navigate('login', false);
                },
              });
            }}
            onOpenOnboarding={() => navigate('onboarding', false)}
            onOpenLaporan={() => navigate('laporan')}
            onNotify={notify}
          />
        )}

        {(currentView === 'onboarding' ||
          currentView === 'login' ||
          currentView === 'role') && (
          <AuthFlowView
            mode={currentView}
            onNavigate={(v) => navigate(v, false)}
            onSelectRole={(selectedRole) => {
              setRole(selectedRole);
              setHistory([]);
              notify(
                'Peran Diaktifkan',
                selectedRole === 'umkm'
                  ? 'Mode Pemilik UMKM'
                  : 'Mode Mitra Pembeli (Peternak / Kompos)',
                'emerald'
              );
              navigate(selectedRole === 'umkm' ? 'dashboard' : 'marketplace', false);
            }}
          />
        )}
      </AppShell>

      {/* Notifications Modal */}
      <ModalSheet
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifikasi WarungCermat"
      >
        <div className="space-y-2.5">
          {liveNotifications.length === 0 ? (
            <div className="p-6 rounded-2xl bg-emerald-50/60 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
              <p className="text-xs font-bold text-[#122019]">Semua Kondisi Aman</p>
              <p className="text-[11px] text-[#5a6e63]">
                Tidak ada peringatan stok kritis, kedaluwarsa, atau pesanan tertunda yang aktif saat ini.
              </p>
            </div>
          ) : (
            liveNotifications.map((n) => {
              const Icon =
                n.tone === 'rose'
                  ? AlertTriangle
                  : n.tone === 'amber'
                    ? Bell
                    : ShoppingBag;
              const iconColor =
                n.tone === 'rose'
                  ? 'text-rose-600'
                  : n.tone === 'amber'
                    ? 'text-amber-600'
                    : 'text-[#16A34A]';

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate(n.target);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-emerald-50/60 hover:bg-emerald-50 border border-emerald-100 flex items-start gap-3 text-left transition-colors"
                >
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
                  <div>
                    <p className="text-xs font-bold text-[#122019]">{n.title}</p>
                    <p className="text-[11px] text-[#5a6e63] mt-0.5">{n.desc}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ModalSheet>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}
