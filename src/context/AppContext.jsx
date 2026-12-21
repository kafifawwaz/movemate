import {
createContext,
useCallback,
useContext,
useEffect,
useMemo,
useRef,
useState,
} from 'react';
import {
DEMO_ACCOUNT,
MOVER_POOL,
PAYMENT_METHODS,
PRICING,
TRACKING_STEPS,
formatDateTime,
formatRupiah,
getInitialData,
} from '../data/mockData';

const DATA_KEY = 'movemate:data:v1';
const SESSION_KEY = 'movemate:session:v1';
const EMAIL_RE = /^\S+@\S+\.\S+$/;

// ---------- Helper localStorage (aman dari error / quota penuh) ----------
function readStorage(key, fallback) {
try {
const raw = window.localStorage.getItem(key);
return raw ? JSON.parse(raw) : fallback;
} catch {
return fallback;
}
}

function writeStorage(key, value) {
try {
window.localStorage.setItem(key, JSON.stringify(value));
return true;
} catch {
return false;
}
}

function loadData() {
const stored = readStorage(DATA_KEY, null);
if (!stored || !stored.user) return getInitialData();
return { ...getInitialData(), ...stored };
}

function generateTrxId(existing = []) {
const ids = new Set(existing.map((t) => t.id));
let id;
do {
id = `TRX-2026-${String(Math.floor(100 + Math.random() * 900))}`;
} while (ids.has(id));
return id;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
const [data, setData] = useState(loadData);
const [session, setSession] = useState(() => readStorage(SESSION_KEY, { loggedIn: false }));
const [toasts, setToasts] = useState([]);

// Ref agar callback selalu membaca data terbaru (hindari stale closure)
const dataRef = useRef(data);
dataRef.current = data;
const toastCounter = useRef(0);

// ---------- Sinkronisasi localStorage ----------
useEffect(() => {
writeStorage(DATA_KEY, data);
}, [data]);

useEffect(() => {
writeStorage(SESSION_KEY, session);
}, [session]);

// ============================================================
// TOAST
// ============================================================
const dismissToast = useCallback((id) => {
setToasts((prev) => prev.filter((t) => t.id !== id));
}, []);

const showToast = useCallback(
(message, type = 'success', duration = 3000) => {
    toastCounter.current += 1;
    const id = toastCounter.current;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => dismissToast(id), duration);
    return id;
},
[dismissToast]
);

// ============================================================
// AUTH
// ============================================================
const login = useCallback(
(email, password) => {
    const user = dataRef.current.user;
    if (!email?.trim() || !password) {
    return { ok: false, error: 'Email dan password wajib diisi.' };
    }
    const emailMatch = user.email.toLowerCase() === email.trim().toLowerCase();
    if (emailMatch && user.password === password) {
    setSession({ loggedIn: true });
    showToast(`Selamat datang kembali, ${user.name.split(' ')[0]}!`);
    return { ok: true };
    }
    return { ok: false, error: 'Email atau password salah.' };
},
[showToast]
);

const loginDemo = useCallback(() => {
// Pastikan data demo bersih jika sebelumnya ada akun hasil registrasi / email yang diubah
const current = dataRef.current.user;
if (current.email !== DEMO_ACCOUNT.email) {
    setData(getInitialData());
}
setSession({ loggedIn: true });
showToast('Masuk sebagai Akun Demo (Rafi Aditya).');
return { ok: true };
}, [showToast]);

const register = useCallback(
({ name, email, phone, password, address }) => {
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password || !address?.trim()) {
    return { ok: false, error: 'Semua kolom wajib diisi.' };
    }
    if (!EMAIL_RE.test(email.trim())) {
    return { ok: false, error: 'Format email tidak valid.' };
    }
    if (password.length < 8) {
    return { ok: false, error: 'Password minimal 8 karakter.' };
    }
    const base = getInitialData();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const now = new Date();
    setData({
    ...base,
    user: {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        balance: 0,
        address: address.trim(),
        memberSince: `${months[now.getMonth()]} ${now.getFullYear()}`,
    },
    activeOrder: null,
    orderHistory: [],
    sellRequests: [],
    transactions: [],
    });
    setSession({ loggedIn: true });
    showToast(`Akun berhasil dibuat. Selamat datang, ${name.trim().split(' ')[0]}!`);
    return { ok: true };
},
[showToast]
);

const logout = useCallback(() => {
setSession({ loggedIn: false });
showToast('Kamu sudah keluar dari akun.', 'info');
}, [showToast]);

const resetDemo = useCallback(() => {
// Mengembalikan semua data (termasuk nama, email, dan password akun) ke default
setData(getInitialData());
showToast('Data demo dikembalikan ke kondisi awal.', 'info');
}, [showToast]);

// ============================================================
// PROFIL
// ============================================================
/**
 * Perbarui profil pengguna.
 * Input: { name, email, oldPassword, newPassword, confirmPassword }
 * Output: { ok: true } atau { ok: false, field, error } — `field` menunjuk kolom yang bermasalah.
 * Kolom password bersifat opsional; jika salah satunya diisi, semuanya divalidasi.
 */
const updateProfile = useCallback(
({ name, email, oldPassword = '', newPassword = '', confirmPassword = '' }) => {
    const current = dataRef.current.user;
    const nextName = (name ?? '').trim();
    const nextEmail = (email ?? '').trim();

    if (!nextName) return { ok: false, field: 'name', error: 'Nama tidak boleh kosong.' };
    if (nextName.length < 2) return { ok: false, field: 'name', error: 'Nama minimal 2 karakter.' };
    if (!nextEmail) return { ok: false, field: 'email', error: 'Email tidak boleh kosong.' };
    if (!EMAIL_RE.test(nextEmail)) return { ok: false, field: 'email', error: 'Format email tidak valid.' };

    const wantsPasswordChange = Boolean(oldPassword || newPassword || confirmPassword);
    if (wantsPasswordChange) {
    if (!oldPassword) {
        return { ok: false, field: 'oldPassword', error: 'Masukkan password lama untuk mengganti password.' };
    }
    if (oldPassword !== current.password) {
        return { ok: false, field: 'oldPassword', error: 'Password lama salah.' };
    }
    if (!newPassword) {
        return { ok: false, field: 'newPassword', error: 'Masukkan password baru.' };
    }
    if (newPassword.length < 8) {
        return { ok: false, field: 'newPassword', error: 'Password baru minimal 8 karakter.' };
    }
    if (newPassword === oldPassword) {
        return { ok: false, field: 'newPassword', error: 'Password baru harus berbeda dari password lama.' };
    }
    if (newPassword !== confirmPassword) {
        return { ok: false, field: 'confirmPassword', error: 'Konfirmasi password tidak cocok.' };
    }
    }

    const unchanged =
    nextName === current.name && nextEmail === current.email && !wantsPasswordChange;
    if (unchanged) {
    return { ok: false, field: 'form', error: 'Belum ada perubahan untuk disimpan.' };
    }

    setData((prev) => ({
    ...prev,
    user: {
        ...prev.user,
        name: nextName,
        email: nextEmail,
        password: wantsPasswordChange ? newPassword : prev.user.password,
    },
    }));
    showToast('Profil berhasil diperbarui');
    return { ok: true };
},
[showToast]
);

// ============================================================
// PEMBAYARAN (dipakai PaymentModal)
// ============================================================
const processPayment = useCallback(({ title, amount, method }) => {
const current = dataRef.current;
const methodInfo = PAYMENT_METHODS.find((m) => m.id === method);
if (!methodInfo) return { ok: false, error: 'Metode pembayaran tidak valid.' };

if (method === 'wallet' && current.user.balance < amount) {
    return {
    ok: false,
    error: `Saldo tidak cukup. Saldo kamu ${formatRupiah(current.user.balance)}, dibutuhkan ${formatRupiah(amount)}.`,
    };
}

const trx = {
    id: generateTrxId(current.transactions),
    date: formatDateTime(),
    title,
    amount: -Math.abs(amount),
    method: methodInfo.transactionLabel,
    status: 'Lunas',
};

setData((prev) => ({
    ...prev,
    user: {
    ...prev.user,
    balance: method === 'wallet' ? prev.user.balance - Math.abs(amount) : prev.user.balance,
    },
    transactions: [trx, ...prev.transactions],
}));

return { ok: true, trx };
}, []);

// ============================================================
// PESAN PINDAHAN & TRACKING
// ============================================================
const placeMoveOrder = useCallback((draft, trx) => {
const current = dataRef.current;
const vehicle = current.vehicles.find((v) => v.id === draft.vehicleId);
const mover = MOVER_POOL[Math.floor(Math.random() * MOVER_POOL.length)];
const orderId = `MOV-${Math.floor(10000 + Math.random() * 90000)}`;
const boxId = `BOX-MM-${String(Math.floor(100 + Math.random() * 900)).slice(0, 3)}`;

const order = {
    orderId,
    pickup: draft.pickup,
    destination: draft.destination,
    date: draft.date,
    time: draft.time,
    vehicleId: draft.vehicleId,
    vehicle: vehicle?.name ?? 'Pick-up Bak',
    hasStairs: !!draft.hasStairs,
    selectedSupplies: draft.selectedSupplies ?? [],
    totalCost: draft.totalCost,
    statusStep: 0,
    distanceKm: draft.distanceKm ?? 8.2,
    etaMinutes: draft.etaMinutes ?? 24,
    trxId: trx?.id ?? null,
    mover: { ...mover, boxId },
};

setData((prev) => ({
    ...prev,
    // Arsipkan pesanan aktif lama (jika ada) agar tidak hilang diam-diam
    orderHistory: prev.activeOrder
    ? [{ ...prev.activeOrder, finalStatus: 'Digantikan' }, ...prev.orderHistory]
    : prev.orderHistory,
    activeOrder: order,
    transactions: trx
    ? prev.transactions.map((t) =>
        t.id === trx.id ? { ...t, title: `${t.title} ${orderId}` } : t
        )
    : prev.transactions,
}));

return order;
}, []);

const advanceTrackingStep = useCallback(() => {
const order = dataRef.current.activeOrder;
if (!order) return { ok: false, error: 'Tidak ada pesanan aktif.' };
if (order.statusStep >= TRACKING_STEPS.length - 1) {
    showToast('Pesanan sudah selesai. Tekan "Konfirmasi Selesai".', 'info');
    return { ok: false, error: 'Sudah pada tahap akhir.' };
}
const next = order.statusStep + 1;
setData((prev) => ({
    ...prev,
    activeOrder: { ...prev.activeOrder, statusStep: next },
}));
showToast(`Status pesanan: ${TRACKING_STEPS[next].label}`);
return { ok: true, step: next };
}, [showToast]);

const completeOrder = useCallback(() => {
const order = dataRef.current.activeOrder;
if (!order) return { ok: false, error: 'Tidak ada pesanan aktif.' };
if (order.statusStep < TRACKING_STEPS.length - 1) {
    showToast('Pesanan belum selesai. Majukan status hingga "Selesai" dulu.', 'error');
    return { ok: false, error: 'Pesanan belum mencapai tahap Selesai.' };
}
setData((prev) => ({
    ...prev,
    orderHistory: [{ ...prev.activeOrder, finalStatus: 'Selesai' }, ...prev.orderHistory],
    activeOrder: null,
}));
showToast('Pesanan pindahan selesai. Terima kasih sudah memakai MOVEMATE!');
return { ok: true };
}, [showToast]);

const cancelOrder = useCallback(() => {
const order = dataRef.current.activeOrder;
if (!order) return { ok: false, error: 'Tidak ada pesanan aktif.' };
if (order.statusStep >= 2) {
    showToast('Pesanan tidak bisa dibatalkan saat barang sedang diangkut.', 'error');
    return { ok: false, error: 'Pesanan sedang diangkut.' };
}

const refund = {
    id: generateTrxId(dataRef.current.transactions),
    date: formatDateTime(),
    title: `Refund Pembatalan ${order.orderId}`,
    amount: order.totalCost,
    method: 'Saldo MOVEMATE',
    status: 'Lunas',
};

setData((prev) => ({
    ...prev,
    user: { ...prev.user, balance: prev.user.balance + order.totalCost },
    orderHistory: [{ ...prev.activeOrder, finalStatus: 'Dibatalkan' }, ...prev.orderHistory],
    activeOrder: null,
    transactions: [refund, ...prev.transactions],
}));
showToast(`Pesanan dibatalkan. ${formatRupiah(order.totalCost)} dikembalikan ke Saldo.`, 'info');
return { ok: true };
}, [showToast]);

// ============================================================
// MARKETPLACE
// ============================================================
const markItemSold = useCallback((itemId) => {
setData((prev) => ({
    ...prev,
    marketplaceItems: prev.marketplaceItems.map((item) =>
    item.id === itemId ? { ...item, status: 'SOLD' } : item
    ),
}));
}, []);

const withdrawFunds = useCallback(
(amount) => {
    const current = dataRef.current;
    const value = Number(amount);
    if (!value || value <= 0) {
    showToast('Nominal pencairan tidak valid.', 'error');
    return { ok: false, error: 'Nominal tidak valid.' };
    }
    if (value > current.user.balance) {
    showToast('Saldo tidak mencukupi untuk pencairan.', 'error');
    return { ok: false, error: 'Saldo tidak cukup.' };
    }
    const trx = {
    id: generateTrxId(current.transactions),
    date: formatDateTime(),
    title: 'Pencairan Dana ke Rekening',
    amount: -value,
    method: 'Transfer Bank (Simulasi)',
    status: 'Diproses',
    };
    setData((prev) => ({
    ...prev,
    user: { ...prev.user, balance: prev.user.balance - value },
    transactions: [trx, ...prev.transactions],
    }));
    showToast(`Pencairan ${formatRupiah(value)} diajukan (simulasi).`);
    return { ok: true, trx };
},
[showToast]
);

// ============================================================
// SELL MY STUFF
// ============================================================
const submitSellRequest = useCallback(
({ title, description, condition, proposedPrice, photos = [] }) => {
    if (!title?.trim()) return { ok: false, error: 'Nama barang wajib diisi.' };
    const price = Number(proposedPrice);
    if (!price || price <= 0) return { ok: false, error: 'Harga jual harus lebih dari 0.' };

    const request = {
    id: `req-${Date.now().toString(36)}`,
    title: title.trim(),
    description: description?.trim() ?? '',
    condition,
    proposedPrice: price,
    netAmount: Math.round(price * (1 - PRICING.sellCommissionRate)),
    status: 'PENDING',
    submittedAt: formatDateTime().slice(0, 10),
    photos,
    notes: 'Menunggu verifikasi tim MOVEMATE (maks. 1x24 jam). Kamu akan dapat notifikasi setelah barang direview.',
    };

    setData((prev) => ({ ...prev, sellRequests: [request, ...prev.sellRequests] }));
    showToast('Pengajuan penjualan berhasil dikirim. Status: Pending Review.');
    return { ok: true, request };
},
[showToast]
);

// Simulasi keputusan kurator (karena tidak ada panel Admin)
const resolveSellRequest = useCallback(
(id, decision, reason) => {
    const approved = decision === 'APPROVED';
    setData((prev) => ({
    ...prev,
    sellRequests: prev.sellRequests.map((r) =>
        r.id === id
        ? {
            ...r,
            status: approved ? 'APPROVED' : 'REJECTED',
            notes: approved
                ? 'Barang disetujui tim kurasi. Silakan tentukan jadwal penjemputan armada.'
                : reason || 'Foto kurang jelas atau kondisi barang belum memenuhi standar.',
            }
        : r
    ),
    }));
    showToast(approved ? 'Pengajuan disetujui tim kurasi.' : 'Pengajuan ditolak tim kurasi.', approved ? 'success' : 'info');
},
[showToast]
);

const scheduleSellPickup = useCallback(
(id, date, time) => {
    if (!date || !time) return { ok: false, error: 'Tanggal dan jam jemput wajib diisi.' };
    setData((prev) => ({
    ...prev,
    sellRequests: prev.sellRequests.map((r) =>
        r.id === id
        ? {
            ...r,
            status: 'SCHEDULED',
            pickupSchedule: { date, time },
            notes: `Jadwal jemput: ${date}, ${time}. Tim kami akan datang mengambil barangmu.`,
            }
        : r
    ),
    }));
    showToast('Jadwal jemput berhasil dipilih.');
    return { ok: true };
},
[showToast]
);

// ============================================================
// VALUE
// ============================================================
const value = useMemo(
() => ({
    // state
    user: data.user,
    balance: data.user.balance,
    vehicles: data.vehicles,
    supplies: data.supplies,
    activeOrder: data.activeOrder,
    orderHistory: data.orderHistory,
    sellRequests: data.sellRequests,
    marketplaceItems: data.marketplaceItems,
    transactions: data.transactions,
    isAuthenticated: !!session.loggedIn,
    toasts,
    // toast
    showToast,
    dismissToast,
    // auth & profil
    login,
    loginDemo,
    register,
    logout,
    resetDemo,
    updateProfile,
    // payment & checkout
    processPayment,
    placeMoveOrder,
    markItemSold,
    withdrawFunds,
    // tracking
    advanceTrackingStep,
    completeOrder,
    cancelOrder,
    // sell
    submitSellRequest,
    resolveSellRequest,
    scheduleSellPickup,
}),
[
    data,
    session,
    toasts,
    showToast,
    dismissToast,
    login,
    loginDemo,
    register,
    logout,
    resetDemo,
    updateProfile,
    processPayment,
    placeMoveOrder,
    markItemSold,
    withdrawFunds,
    advanceTrackingStep,
    completeOrder,
    cancelOrder,
    submitSellRequest,
    resolveSellRequest,
    scheduleSellPickup,
]
);

return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
const ctx = useContext(AppContext);
if (!ctx) throw new Error('useApp harus dipakai di dalam <AppProvider>.');
return ctx;
}