import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
AlertCircle,
CalendarDays,
Clock,
Flag,
FlaskConical,
Footprints,
Info,
MapPin,
Minus,
Plus,
} from 'lucide-react';
import MockMap from '../components/MockMap';
import PaymentModal from '../components/PaymentModal';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNT, PRICING, formatRupiah } from '../data/mockData';
import { formatDateShort, todayISO, tomorrowISO } from '../utils/date';

const DEFAULT_PICKUP = 'Jl. Kaliurang km 5, Sleman';
const DEFAULT_DESTINATION = 'Jl. Gejayan No. 21, Depok';

// Sewa armada sudah mencakup 10 km pertama; selebihnya dikenai tarif per km
const INCLUDED_KM = 10;
const EXTRA_KM_FEE = 4000;
const MAX_QTY = 20;

const SUPPLY_UNITS = { 'sup-box': 'pcs', 'sup-bubble': 'paket', 'sup-tape': 'roll' };

const inputCls =
'w-full rounded-xl border border-slate-200 bg-canvas px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20';

// Estimasi jarak tiruan (deterministik) dari teks alamat — tanpa API peta
function estimateDistance(pickup, destination) {
const a = pickup.trim().toLowerCase();
const b = destination.trim().toLowerCase();
if (!a || !b) return null;
if (a === DEFAULT_PICKUP.toLowerCase() && b === DEFAULT_DESTINATION.toLowerCase()) return 8.2;
let h = 0;
for (const c of `${a}>${b}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
return Math.round((3 + (h % 2200) / 100) * 10) / 10; // 3,0 – 25,0 km
}

const formatKm = (km) => km.toFixed(1).replace('.', ',');

function SectionLabel({ children }) {
return <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{children}</p>;
}

export default function MovePage() {
const { user, vehicles, supplies, activeOrder, placeMoveOrder, showToast } = useApp();
const navigate = useNavigate();

const today = todayISO();
const tomorrow = tomorrowISO();

const [pickup, setPickup] = useState(user.email === DEMO_ACCOUNT.email ? DEFAULT_PICKUP : user.address || DEFAULT_PICKUP);
const [destination, setDestination] = useState(DEFAULT_DESTINATION);
const [date, setDate] = useState(tomorrow);
const [time, setTime] = useState('09:00');
const [vehicleId, setVehicleId] = useState('v-pickup');
const [hasStairs, setHasStairs] = useState(true);
const [qty, setQty] = useState({ 'sup-box': 3, 'sup-bubble': 1, 'sup-tape': 0 });
const [error, setError] = useState('');
const [confirmOpen, setConfirmOpen] = useState(false);
const [payOpen, setPayOpen] = useState(false);

// ---------- Perhitungan real-time ----------
const vehicle = vehicles.find((v) => v.id === vehicleId) ?? vehicles[0];
const km = useMemo(() => estimateDistance(pickup, destination), [pickup, destination]);
const eta = km == null ? null : Math.max(5, Math.round(km * 2.9));
const extraKm = km == null ? 0 : Math.max(0, Math.ceil(km - INCLUDED_KM));
const distanceFee = extraKm * EXTRA_KM_FEE;
const stairsFee = hasStairs ? PRICING.stairsFee : 0;

// Packing supplies wajib dipesan maks. H-1: jika tanggal pindahan hari ini / lewat, terkunci
const suppliesLocked = !date || date < tomorrow;
const chosenSupplies = suppliesLocked
? []
: supplies.filter((s) => (qty[s.id] ?? 0) > 0).map((s) => ({ id: s.id, quantity: qty[s.id] }));
const suppliesTotal = chosenSupplies.reduce((sum, c) => {
const s = supplies.find((x) => x.id === c.id);
return sum + (s ? s.price * c.quantity : 0);
}, 0);

const total = (vehicle?.basePrice ?? 0) + distanceFee + stairsFee + suppliesTotal;

const breakdown = [
{
    label: `Sewa ${vehicle?.name ?? ''}${km != null ? ` (jarak ±${Math.round(km)} km)` : ''}`,
    amount: vehicle?.basePrice ?? 0,
},
...(distanceFee > 0 ? [{ label: `Jarak tambahan (${extraKm} km × ${formatRupiah(EXTRA_KM_FEE)})`, amount: distanceFee }] : []),
...(hasStairs ? [{ label: 'Biaya tangga', amount: stairsFee }] : []),
...chosenSupplies.map((c) => {
    const s = supplies.find((x) => x.id === c.id);
    return { label: `${s.name} × ${c.quantity}`, amount: s.price * c.quantity };
}),
];

// ---------- Handler ----------
const setSupplyQty = (id, value) =>
setQty((q) => ({ ...q, [id]: Math.min(MAX_QTY, Math.max(0, value)) }));

const validate = () => {
if (pickup.trim().length < 5) return 'Alamat penjemputan minimal 5 karakter.';
if (destination.trim().length < 5) return 'Alamat tujuan minimal 5 karakter.';
if (pickup.trim().toLowerCase() === destination.trim().toLowerCase())
    return 'Alamat jemput dan alamat tujuan tidak boleh sama.';
if (!date) return 'Pilih tanggal pindahan.';
if (!time) return 'Pilih jam pindahan.';
if (date < today) return 'Tanggal pindahan tidak boleh di masa lalu.';
if (date === today) {
    const [h, m] = time.split(':').map(Number);
    const when = new Date();
    when.setHours(h, m, 0, 0);
    if (when <= new Date()) return 'Jam pindahan hari ini sudah lewat. Pilih jam yang lebih akhir.';
}
return '';
};

const handleSubmit = () => {
const msg = validate();
if (msg) {
    setError(msg);
    showToast(msg, 'error');
    return;
}
setError('');
if (activeOrder) setConfirmOpen(true);
else setPayOpen(true);
};

const buildDraft = () => ({
pickup: pickup.trim(),
destination: destination.trim(),
date,
time: `${time} WIB`,
vehicleId,
hasStairs,
selectedSupplies: chosenSupplies,
totalCost: total,
distanceKm: km,
etaMinutes: eta,
});

const paymentDetails = [
{ label: 'Rute', value: `${pickup.trim()} → ${destination.trim()}` },
{ label: 'Jadwal', value: `${formatDateShort(date)}, ${time} WIB` },
{ label: 'Armada', value: `${vehicle?.name}${hasStairs ? ' + tangga' : ''}` },
{
    label: 'Packing supplies',
    value: chosenSupplies.length
    ? `${chosenSupplies.reduce((n, c) => n + c.quantity, 0)} item`
    : 'Tidak ada',
},
];

return (
<main className="relative md:h-[calc(100vh-4rem)] md:overflow-hidden">
    {/* ================= PETA (map-first) ================= */}
    <div className="relative h-64 sm:h-80 md:absolute md:inset-0 md:h-auto">
    <MockMap distanceKm={km} etaMinutes={eta} className="h-full w-full" />
    </div>

    {/* ================= FORM MENGAMBANG ================= */}
    <section
    className="relative z-10 -mt-5 rounded-t-3xl bg-white pb-20 shadow-float md:absolute md:bottom-6 md:left-6 md:top-6 md:mt-0 md:flex md:w-[400px] md:flex-col md:rounded-3xl md:border md:border-slate-200 md:pb-0"
    aria-label="Form pesan pindahan"
    >
    <div className="md:min-h-0 md:flex-1 md:overflow-y-auto">
        <div className="space-y-5 px-5 pb-5 pt-5">
        <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Pesan Pindahan</h1>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            Mode Demo / Simulasi
            </span>
        </div>

        {activeOrder && (
            <div className="flex items-start gap-2 rounded-xl bg-accent-light p-3 text-xs text-accent-dark" role="note">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
                Kamu masih punya pesanan aktif <strong>{activeOrder.orderId}</strong>. Membuat pesanan baru akan
                menggantikannya di halaman pelacakan.
            </span>
            </div>
        )}

        {/* Alamat */}
        <div className="space-y-3">
            <div>
            <label htmlFor="pickup" className="block">
                <SectionLabel>Alamat Jemput (Kost Lama)</SectionLabel>
            </label>
            <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
                <input
                id="pickup"
                type="text"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Alamat penjemputan lengkap"
                className={`${inputCls} pl-9`}
                />
            </div>
            </div>
            <div>
            <label htmlFor="destination" className="block">
                <SectionLabel>Alamat Tujuan (Kost Baru)</SectionLabel>
            </label>
            <div className="relative">
                <Flag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
                <input
                id="destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Alamat pengantaran lengkap"
                className={`${inputCls} pl-9`}
                />
            </div>
            </div>
            {km != null && (
            <p className="text-xs text-slate-500">
                Estimasi jarak <strong className="text-slate-700">{formatKm(km)} km</strong> · ±{eta} menit
                perjalanan
            </p>
            )}
        </div>

        {/* Jadwal */}
        <div>
            <SectionLabel>Tanggal &amp; Jam</SectionLabel>
            <div className="grid grid-cols-[1.4fr_1fr] gap-2">
            <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Tanggal pindahan"
                className={`${inputCls} pl-9`}
                />
            </div>
            <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                aria-label="Jam pindahan (WIB)"
                className={`${inputCls} pl-9`}
                />
            </div>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
            {date ? `${formatDateShort(date)} · ${time || '--:--'} WIB` : 'Pilih tanggal & jam (WIB)'}
            </p>
        </div>

        {/* Kendaraan */}
        <div>
            <SectionLabel>Pilih Kendaraan</SectionLabel>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Pilih kendaraan">
            {vehicles.map((v) => {
                const active = v.id === vehicleId;
                return (
                <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setVehicleId(v.id)}
                    className={`rounded-xl border-2 p-2.5 text-left transition-colors ${
                    active ? 'border-primary bg-tint' : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                >
                    <span className={`block text-sm font-bold ${active ? 'text-primary' : 'text-slate-900'}`}>
                    {v.name}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-slate-600">{formatRupiah(v.basePrice)}</span>
                    <span className="mt-1 block text-[10px] leading-snug text-slate-500">{v.capacity}</span>
                </button>
                );
            })}
            </div>
        </div>

        {/* Toggle Ada Tangga */}
        <div className="flex items-center justify-between gap-4 rounded-xl bg-canvas p-3">
            <div className="flex items-start gap-2.5">
            <Footprints className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
                <p id="stairs-label" className="text-sm font-semibold text-slate-900">
                Ada Tangga
                </p>
                <p className="text-xs text-slate-500">
                Biaya tambahan angkut lewat tangga, {formatRupiah(PRICING.stairsFee)}
                </p>
            </div>
            </div>
            <button
            type="button"
            role="switch"
            aria-checked={hasStairs}
            aria-labelledby="stairs-label"
            onClick={() => setHasStairs((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                hasStairs ? 'bg-primary' : 'bg-slate-300'
            }`}
            >
            <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                hasStairs ? 'left-[22px]' : 'left-0.5'
                }`}
            />
            </button>
        </div>

        {/* Packing supplies */}
        <div>
            <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-900">Packing Supplies</p>
            <span className="rounded-full bg-accent-light px-2.5 py-1 text-[11px] font-semibold text-accent-dark">
                Wajib pesan maks. H-1
            </span>
            </div>

            {suppliesLocked && (
            <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-accent-light px-3 py-2 text-xs text-accent-dark">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Packing supplies tidak bisa dipesan untuk pindahan hari ini. Pilih tanggal mulai besok.
            </p>
            )}

            <ul className={`mt-1 divide-y divide-slate-100 ${suppliesLocked ? 'opacity-50' : ''}`}>
            {supplies.map((s) => {
                const q = qty[s.id] ?? 0;
                const checked = q > 0;
                return (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                    <input
                    id={`sup-${s.id}`}
                    type="checkbox"
                    checked={checked && !suppliesLocked}
                    disabled={suppliesLocked}
                    onChange={() => setSupplyQty(s.id, checked ? 0 : 1)}
                    className="h-4 w-4 shrink-0 rounded accent-primary"
                    />
                    <label htmlFor={`sup-${s.id}`} className="min-w-0 flex-1 cursor-pointer">
                    <span className="block truncate text-sm text-slate-800">{s.name}</span>
                    <span className="block text-xs text-slate-500">
                        {formatRupiah(s.price)} / {SUPPLY_UNITS[s.id] ?? 'pcs'}
                    </span>
                    </label>
                    {checked && !suppliesLocked && (
                    <div className="flex items-center gap-1.5">
                        <button
                        type="button"
                        onClick={() => setSupplyQty(s.id, q - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
                        aria-label={`Kurangi ${s.name}`}
                        >
                        <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">{q}</span>
                        <button
                        type="button"
                        onClick={() => setSupplyQty(s.id, q + 1)}
                        disabled={q >= MAX_QTY}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
                        aria-label={`Tambah ${s.name}`}
                        >
                        <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>
                    )}
                </li>
                );
            })}
            </ul>
        </div>

        {/* Rincian biaya */}
        <div className="rounded-2xl bg-tint p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-primary-700">Rincian Biaya</p>
            <ul className="space-y-1.5 text-xs text-slate-700">
            {breakdown.map((row) => (
                <li key={row.label} className="flex justify-between gap-4">
                <span>{row.label}</span>
                <span className="shrink-0 font-medium tabular-nums text-slate-900">{formatRupiah(row.amount)}</span>
                </li>
            ))}
            </ul>
        </div>
        </div>
    </div>

    {/* Footer: total + tombol bayar */}
    <div className="border-t border-slate-100 bg-white px-5 pb-5 pt-4 md:rounded-b-3xl">
        {error && (
        <p className="mb-3 flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
        </p>
        )}
        <div className="mb-3 flex items-end justify-between">
        <span className="text-sm font-semibold text-slate-900">Estimasi Total</span>
        <span className="text-2xl font-extrabold tabular-nums text-primary">{formatRupiah(total)}</span>
        </div>
        <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
        >
        Konfirmasi &amp; Bayar
        </button>
    </div>
    </section>

    {/* ================= KONFIRMASI GANTI PESANAN AKTIF ================= */}
    {confirmOpen && activeOrder && (
    <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 animate-fade-in sm:items-center sm:p-4"
        role="alertdialog"
        aria-modal="true"
        aria-label="Ganti pesanan aktif"
    >
        <div className="w-full rounded-t-3xl bg-white p-6 shadow-float animate-slide-up sm:max-w-sm sm:rounded-3xl sm:animate-pop-in">
        <h2 className="text-lg font-bold text-slate-900">Buat pesanan baru?</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Pesanan aktif <strong>{activeOrder.orderId}</strong> akan dipindahkan ke riwayat dan pelacakan beralih
            ke pesanan baru ini.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
            <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
            Batal
            </button>
            <button
            type="button"
            onClick={() => {
                setConfirmOpen(false);
                setPayOpen(true);
            }}
            className="rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
            >
            Lanjut Bayar
            </button>
        </div>
        </div>
    </div>
    )}

    {/* ================= MODAL PEMBAYARAN ================= */}
    <PaymentModal
    open={payOpen}
    onClose={() => setPayOpen(false)}
    amount={total}
    title="Pemesanan Jasa Pindahan"
    details={paymentDetails}
    onPaid={(trx) => placeMoveOrder(buildDraft(), trx)}
    onDone={() => navigate('/tracking')}
    />
</main>
);
}
