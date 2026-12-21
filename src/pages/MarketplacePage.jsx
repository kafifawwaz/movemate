import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, FlaskConical, Search, SearchX, Wallet, X } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';
import { useApp } from '../context/AppContext';
import { PRICING, formatRupiah } from '../data/mockData';
import { formatDateShort } from '../utils/date';

// ---------- Ilustrasi produk (SVG inline — tidak mungkin broken image) ----------
function pickArt(name = '') {
const n = name.toLowerCase();
if (/rak|buku/.test(n)) return 'shelf';
if (/dispenser|galon/.test(n)) return 'dispenser';
if (/kursi/.test(n)) return 'chair';
if (/lampu/.test(n)) return 'lamp';
return 'box';
}

function ProductArt({ name, className = '' }) {
const kind = pickArt(name);
return (
<svg
    viewBox="0 0 200 140"
    preserveAspectRatio="xMidYMid slice"
    className={className}
    role="img"
    aria-label={`Ilustrasi ${name}`}
>
    <rect width="200" height="140" fill="#E0F2FE" />
    <ellipse cx="100" cy="128" rx="56" ry="6" fill="#0F172A" opacity="0.07" />

    {kind === 'shelf' && (
    <g>
        <rect x="62" y="12" width="76" height="114" rx="3" fill="#B7814F" />
        <rect x="68" y="18" width="64" height="102" fill="#EAD5BA" />
        {[44, 70, 96].map((y) => (
        <rect key={y} x="68" y={y} width="64" height="5" fill="#B7814F" />
        ))}
        {[
        [72, 28, '#1E6091'],
        [82, 24, '#F59E0B'],
        [92, 28, '#16A34A'],
        [76, 54, '#DC2626'],
        [88, 50, '#1E6091'],
        [104, 54, '#7C3AED'],
        [74, 80, '#F59E0B'],
        [86, 76, '#0EA5E9'],
        [98, 80, '#1E6091'],
        ].map(([x, y, c]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="8" height={y === 24 || y === 50 || y === 76 ? 20 : 16} fill={c} />
        ))}
    </g>
    )}

    {kind === 'dispenser' && (
    <g>
        <rect x="88" y="8" width="24" height="36" rx="10" fill="#7DD3FC" stroke="#38BDF8" strokeWidth="2" />
        <rect x="72" y="40" width="56" height="88" rx="7" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="84" y="56" width="32" height="16" rx="3" fill="#CBD5E1" />
        <circle cx="92" cy="64" r="3.5" fill="#EF4444" />
        <circle cx="108" cy="64" r="3.5" fill="#3B82F6" />
        <rect x="84" y="94" width="32" height="26" rx="3" fill="#E2E8F0" />
    </g>
    )}

    {kind === 'chair' && (
    <g>
        <rect x="78" y="14" width="44" height="48" rx="12" fill="#334155" />
        <rect x="70" y="64" width="60" height="14" rx="7" fill="#475569" />
        <rect x="97" y="78" width="6" height="30" fill="#94A3B8" />
        <path d="M64 116 L100 106 L136 116" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="64" cy="120" r="5" fill="#334155" />
        <circle cx="100" cy="112" r="5" fill="#334155" />
        <circle cx="136" cy="120" r="5" fill="#334155" />
    </g>
    )}

    {kind === 'lamp' && (
    <g>
        <ellipse cx="100" cy="122" rx="28" ry="6" fill="#64748B" />
        <path d="M100 120 L84 72 L114 42" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M104 28 L138 44 L126 62 L96 46 Z" fill="#FBBF24" />
        <path d="M122 60 L142 94 L112 82 Z" fill="#FDE68A" opacity="0.6" />
    </g>
    )}

    {kind === 'box' && (
    <g>
        <rect x="64" y="40" width="72" height="68" rx="4" fill="#D6B98C" />
        <rect x="64" y="40" width="72" height="14" fill="#C4A276" />
        <rect x="94" y="40" width="12" height="32" fill="#EBDAB8" />
    </g>
    )}
</svg>
);
}

// ---------- Helper tampilan ----------
const signed = (n) => `${n > 0 ? '+' : ''}${formatRupiah(n)}`;
const trxDate = (s) => formatDateShort((s || '').slice(0, 10)).split(', ')[1] ?? s;

const inputCls =
'w-full rounded-xl border border-slate-200 bg-canvas px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20';

// ---------- Modal pencairan dana ----------
function WithdrawModal({ balance, onClose, onSubmit }) {
const [amount, setAmount] = useState(String(balance));
const [error, setError] = useState('');
const value = Number(amount) || 0;

const submit = () => {
const res = onSubmit(value);
if (res.ok) onClose();
else setError(res.error);
};

return (
<div
    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 animate-fade-in sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Ajukan pencairan dana"
>
    <div className="w-full rounded-t-3xl bg-white p-6 shadow-float animate-slide-up sm:max-w-sm sm:rounded-3xl sm:animate-pop-in">
    <div className="flex items-start justify-between gap-3">
        <div>
        <h2 className="text-lg font-bold text-slate-900">Ajukan Pencairan Dana</h2>
        <p className="mt-0.5 text-xs text-slate-500">Simulasi: tidak ada transfer bank yang sebenarnya.</p>
        </div>
        <button
        type="button"
        onClick={onClose}
        className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        aria-label="Tutup"
        >
        <X className="h-5 w-5" />
        </button>
    </div>

    <p className="mt-4 text-sm text-slate-600">
        Saldo tersedia <strong className="text-slate-900">{formatRupiah(balance)}</strong>
    </p>

    <label htmlFor="wd-amount" className="mb-1.5 mt-4 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Nominal pencairan
    </label>
    <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
        Rp
        </span>
        <input
        id="wd-amount"
        type="text"
        inputMode="numeric"
        value={amount ? Number(amount).toLocaleString('id-ID') : ''}
        onChange={(e) => {
            setAmount(e.target.value.replace(/\D/g, '').slice(0, 9));
            setError('');
        }}
        className={`${inputCls} pl-10 font-semibold`}
        />
    </div>
    <button
        type="button"
        onClick={() => setAmount(String(balance))}
        className="mt-1.5 text-xs font-semibold text-primary hover:underline"
    >
        Cairkan semua saldo
    </button>

    {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
        {error}
        </p>
    )}

    <button
        type="button"
        onClick={submit}
        disabled={value <= 0}
        className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-300"
    >
        Ajukan Pencairan {value > 0 ? formatRupiah(value) : ''}
    </button>
    </div>
</div>
);
}

export default function MarketplacePage() {
const { user, balance, marketplaceItems, transactions, markItemSold, withdrawFunds, resetDemo, showToast } =
useApp();

const detailRef = useRef(null);
const [query, setQuery] = useState('');
const [selectedId, setSelectedId] = useState(null);
const [address, setAddress] = useState(user.address);
const [addressError, setAddressError] = useState('');
const [payOpen, setPayOpen] = useState(false);
const [withdrawOpen, setWithdrawOpen] = useState(false);
const [showAll, setShowAll] = useState(false);

// Sinkronkan alamat saat data direset / akun berganti
useEffect(() => {
setAddress(user.address);
}, [user.address]);

// ---------- Pencarian real-time ----------
const filtered = useMemo(() => {
const q = query.trim().toLowerCase();
if (!q) return marketplaceItems;
return marketplaceItems.filter((i) =>
    [i.name, i.condition, i.location, i.description].filter(Boolean).join(' ').toLowerCase().includes(q)
);
}, [marketplaceItems, query]);

const selected =
marketplaceItems.find((i) => i.id === selectedId) ??
marketplaceItems.find((i) => i.status === 'AVAILABLE') ??
marketplaceItems[0] ??
null;

const isSold = selected?.status === 'SOLD';
const shipping = PRICING.marketplaceShippingFee;
const service = PRICING.marketplaceServiceFee;
const total = selected ? selected.price + shipping + service : 0;

const soldCount = transactions.filter((t) => t.amount > 0 && /^penjualan/i.test(t.title)).length;
const visibleTrx = showAll ? transactions : transactions.slice(0, 4);

// ---------- Handler ----------
const selectItem = (id) => {
setSelectedId(id);
if (window.matchMedia('(max-width: 1279px)').matches) {
    window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}
};

const handleCheckout = () => {
if (!selected || isSold) return;
if (address.trim().length < 5) {
    setAddressError('Isi alamat kirim terlebih dahulu.');
    showToast('Isi alamat kirim terlebih dahulu.', 'error');
    return;
}
setAddressError('');
setPayOpen(true);
};

const handlePaymentDone = () => {
setPayOpen(false);
const next = marketplaceItems.find((i) => i.status === 'AVAILABLE' && i.id !== selected?.id);
setSelectedId(next?.id ?? selected?.id ?? null);
window.scrollTo({ top: 0, behavior: 'smooth' });
showToast('Barang berstatus SOLD. Pengeluaran tercatat di Riwayat Transaksi.', 'info');
};

const handleReset = () => {
resetDemo();
setQuery('');
setSelectedId(null);
setShowAll(false);
};

return (
<main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
    <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_340px_320px]">
    {/* ================= KATALOG ================= */}
    <section className="lg:col-span-2 xl:col-span-1" aria-label="Katalog barang bekas">
        <form
        onSubmit={(e) => e.preventDefault()}
        role="search"
        className="flex gap-2"
        >
        <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kasur, kipas angin, rak buku, meja belajar..."
            aria-label="Cari barang"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {query && (
            <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Hapus pencarian"
            >
                <X className="h-4 w-4" />
            </button>
            )}
        </div>
        <button
            type="submit"
            className="rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
        >
            Cari
        </button>
        </form>

        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
        {query.trim()
            ? `${filtered.length} barang ditemukan untuk “${query.trim()}”`
            : `${marketplaceItems.length} barang di katalog`}
        </p>

        {filtered.length === 0 ? (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-tint text-primary">
            <SearchX className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-bold text-slate-900">Barang tidak ditemukan</p>
            <p className="mt-1 text-xs text-slate-500">Coba kata kunci lain, misalnya “rak”, “kursi”, atau “lampu”.</p>
            <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
            >
            Tampilkan semua barang
            </button>
        </div>
        ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-2">
            {filtered.map((item) => {
            const sold = item.status === 'SOLD';
            const active = selected?.id === item.id;
            return (
                <li key={item.id}>
                <button
                    type="button"
                    onClick={() => selectItem(item.id)}
                    aria-pressed={active}
                    className={`block w-full rounded-2xl border-2 bg-white p-2.5 text-left shadow-card transition-all sm:p-3 ${
                    active ? 'border-primary' : 'border-transparent hover:border-slate-300'
                    }`}
                >
                    <div className="relative aspect-[10/7] overflow-hidden rounded-xl bg-tint">
                    <ProductArt
                        name={item.name}
                        className={`h-full w-full ${sold ? 'opacity-40 grayscale' : ''}`}
                    />
                    {sold && (
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-extrabold tracking-wide text-white">
                        SOLD
                        </span>
                    )}
                    </div>
                    <h3 className={`mt-3 line-clamp-2 text-sm font-bold ${sold ? 'text-slate-400' : 'text-slate-900'}`}>
                    {item.name}
                    </h3>
                    <p className={`mt-1 text-base font-extrabold ${sold ? 'text-slate-400' : 'text-primary'}`}>
                    {formatRupiah(item.price)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                    {sold ? 'Terjual · Tidak tersedia' : `Kondisi ${item.condition} · ${item.location}`}
                    </p>
                </button>
                </li>
            );
            })}
        </ul>
        )}
    </section>

    {/* ================= DETAIL & CHECKOUT ================= */}
    <section
        ref={detailRef}
        className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-card"
        aria-label="Detail dan checkout"
    >
        <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">Detail &amp; Checkout</h2>
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            Mode Demo / Simulasi
        </span>
        </div>

        {!selected ? (
        <p className="mt-6 text-sm text-slate-500">Belum ada barang di katalog.</p>
        ) : (
        <>
            <div className="relative mt-4 aspect-[10/6] overflow-hidden rounded-2xl bg-tint">
            <ProductArt name={selected.name} className={`h-full w-full ${isSold ? 'opacity-40 grayscale' : ''}`} />
            {isSold && (
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900 px-5 py-2 text-sm font-extrabold tracking-wide text-white">
                SOLD
                </span>
            )}
            </div>

            <h3 className="mt-4 text-lg font-extrabold text-slate-900">{selected.name}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
            {selected.description ?? `Kondisi ${selected.condition.toLowerCase()}.`}
            </p>
            <p className="mt-1 text-xs text-slate-500">
            Kondisi {selected.condition} · {selected.location}
            </p>

            <span
            className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                isSold ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'
            }`}
            >
            {isSold ? 'Sold' : 'Tersedia'}
            </span>

            <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Rincian Pembayaran
            </p>
            <div className="rounded-2xl bg-tint p-4 text-sm">
            <dl className="space-y-1.5 text-slate-600">
                <div className="flex justify-between gap-3">
                <dt>Harga barang</dt>
                <dd className="font-medium tabular-nums text-slate-900">{formatRupiah(selected.price)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                <dt>Ongkir (Pick-up, 8,2 km)</dt>
                <dd className="font-medium tabular-nums text-slate-900">{formatRupiah(shipping)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                <dt>Biaya layanan</dt>
                <dd className="font-medium tabular-nums text-slate-900">{formatRupiah(service)}</dd>
                </div>
            </dl>
            <div className="mt-3 flex items-end justify-between border-t border-primary/20 pt-3">
                <span className="font-bold text-slate-900">Total Bayar</span>
                <span className="text-xl font-extrabold tabular-nums text-primary">{formatRupiah(total)}</span>
            </div>
            </div>

            <label htmlFor="ship-address" className="mb-1.5 mt-4 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Alamat Kirim
            </label>
            <input
            id="ship-address"
            type="text"
            value={address}
            onChange={(e) => {
                setAddress(e.target.value);
                setAddressError('');
            }}
            placeholder="Alamat pengiriman lengkap"
            disabled={isSold}
            className={`${inputCls} disabled:opacity-60`}
            />
            {addressError && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {addressError}
            </p>
            )}

            <button
            type="button"
            onClick={handleCheckout}
            disabled={isSold}
            className="mt-4 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
            {isSold ? 'Barang Sudah Terjual' : 'Checkout & Bayar'}
            </button>
            <p className="mt-2 text-center text-[11px] leading-snug text-slate-400">
            Setelah dibayar, status barang berubah menjadi SOLD dan tidak bisa dibeli lagi.
            </p>
        </>
        )}
    </section>

    {/* ================= PROFIL, SALDO, RIWAYAT ================= */}
    <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card" aria-label="Profil dan saldo">
        <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
            <p className="truncate text-base font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <p className="text-xs text-slate-500">Member sejak {user.memberSince ?? 'Sep 2026'}</p>
        </div>
        </div>

        <div className="mt-4 rounded-2xl bg-primary p-4 text-white">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/80">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            Saldo Penjualan
        </p>
        <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatRupiah(balance)}</p>
        <p className="text-xs text-white/80">Dari {soldCount} barang terjual</p>
        <button
            type="button"
            onClick={() => setWithdrawOpen(true)}
            disabled={balance <= 0}
            className="mt-3 w-full rounded-xl bg-white py-2.5 text-sm font-bold text-primary transition-colors hover:bg-tint disabled:cursor-not-allowed disabled:opacity-60"
        >
            Ajukan Pencairan Dana
        </button>
        </div>

        <h2 className="mt-5 text-base font-bold text-slate-900">Riwayat Transaksi</h2>
        {transactions.length === 0 ? (
        <p className="mt-3 rounded-xl bg-canvas px-4 py-6 text-center text-xs text-slate-500">
            Belum ada transaksi. Pembayaran dan penjualanmu akan tercatat di sini.
        </p>
        ) : (
        <ul className={`mt-2 divide-y divide-slate-100 ${showAll ? 'max-h-80 overflow-y-auto pr-1' : ''}`}>
            {visibleTrx.map((t) => (
            <li key={t.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                <p className="text-sm font-medium leading-snug text-slate-900">{t.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                    {trxDate(t.date)} · {t.id}
                </p>
                {t.status !== 'Lunas' && (
                    <span className="mt-1 inline-block rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark">
                    {t.status}
                    </span>
                )}
                </div>
                <span
                className={`shrink-0 text-sm font-bold tabular-nums ${
                    t.amount > 0 ? 'text-emerald-600' : 'text-slate-900'
                }`}
                >
                {signed(t.amount)}
                </span>
            </li>
            ))}
        </ul>
        )}
        {transactions.length > 4 && (
        <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="mt-1 text-sm font-semibold text-primary hover:underline"
        >
            {showAll ? 'Tampilkan lebih sedikit' : 'Lihat semua riwayat →'}
        </button>
        )}

        <div className="mt-5 border-t border-slate-100 pt-4">
        <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
            Reset Data Demo
        </button>
        <p className="mt-1.5 text-center text-[11px] text-slate-400">
            Mengembalikan semua data ke kondisi awal di perangkat ini.
        </p>
        </div>
    </aside>
    </div>

    {/* ================= MODAL ================= */}
    {selected && (
    <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        amount={total}
        title={`Beli ${selected.name}`}
        details={[
        { label: 'Barang', value: selected.name },
        { label: 'Harga barang', value: formatRupiah(selected.price) },
        { label: 'Ongkir + layanan', value: formatRupiah(shipping + service) },
        ]}
        onPaid={() => markItemSold(selected.id)}
        onDone={handlePaymentDone}
    />
    )}

    {withdrawOpen && (
    <WithdrawModal balance={balance} onClose={() => setWithdrawOpen(false)} onSubmit={withdrawFunds} />
    )}
</main>
);
}