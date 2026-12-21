import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, ChevronsRight, FlaskConical, MapPinned, Star } from 'lucide-react';
import MockMap, { ROUTE_POINTS } from '../components/MockMap';
import { useApp } from '../context/AppContext';
import { TRACKING_PROGRESS, TRACKING_STEPS, formatRupiah } from '../data/mockData';

const DURATION = 1200; // ms — sama dengan transition 1.2s ease-in-out
const PRIMARY = '#1E6091';
const TRAIL = '#0F3049';
const SUPPLY_SHORT = { 'sup-box': 'Box', 'sup-bubble': 'Bubble Wrap', 'sup-tape': 'Lakban' };

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- Geometri rute (predefined waypoints) ----------
const SEGMENTS = ROUTE_POINTS.slice(1).map((p, i) => {
const [x1, y1] = ROUTE_POINTS[i];
const [x2, y2] = p;
return { x1, y1, x2, y2, len: Math.hypot(x2 - x1, y2 - y1) };
});
const TOTAL_LEN = SEGMENTS.reduce((sum, s) => sum + s.len, 0);

// Posisi di sepanjang rute untuk fraksi 0..1, plus jejak titik yang sudah dilalui
function locate(fraction) {
let d = Math.min(1, Math.max(0, fraction)) * TOTAL_LEN;
const trail = [ROUTE_POINTS[0]];
for (const s of SEGMENTS) {
if (d <= s.len) {
    const t = s.len === 0 ? 0 : d / s.len;
    const x = s.x1 + (s.x2 - s.x1) * t;
    const y = s.y1 + (s.y2 - s.y1) * t;
    trail.push([x, y]);
    return { x, y, trail };
}
d -= s.len;
trail.push([s.x2, s.y2]);
}
const last = ROUTE_POINTS[ROUTE_POINTS.length - 1];
return { x: last[0], y: last[1], trail };
}

/* Lapisan truk: dirender sebagai children MockMap (di dalam <svg>).
State animasi diisolasi di sini agar halaman tidak re-render tiap frame. */
function TruckLayer({ target }) {
const [progress, setProgress] = useState(target);
const current = useRef(target);
const raf = useRef(0);

useEffect(() => {
const from = current.current;
if (from === target) return undefined;

const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if (reduce) {
    current.current = target;
    setProgress(target);
    return undefined;
}

const start = performance.now();
const step = (now) => {
    const t = Math.min(1, (now - start) / DURATION);
    const v = from + (target - from) * easeInOut(t);
    current.current = v;
    setProgress(v);
    if (t < 1) raf.current = window.requestAnimationFrame(step);
};
raf.current = window.requestAnimationFrame(step);
return () => window.cancelAnimationFrame(raf.current);
}, [target]);

const { x, y, trail } = locate(progress);
const trailPath = trail.map(([a, b], i) => `${i === 0 ? 'M' : 'L'}${a} ${b}`).join(' ');

return (
<g aria-hidden="true">
    {/* Garis rute aktif (bagian yang sudah dilalui) */}
    <path d={trailPath} fill="none" stroke={TRAIL} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    {/* Ikon truk */}
    <g transform={`translate(${x} ${y})`}>
    <rect x="-40" y="-25" width="80" height="50" rx="25" fill="#fff" stroke={PRIMARY} strokeWidth="4" />
    <rect x="-24" y="-12" width="28" height="19" rx="2" fill={PRIMARY} />
    <path d="M8 -6 H17 Q21 -6 22 -2 L24 7 H8 Z" fill={PRIMARY} />
    <circle cx="-13" cy="9" r="5" fill={TRAIL} stroke="#fff" strokeWidth="2" />
    <circle cx="14" cy="9" r="5" fill={TRAIL} stroke="#fff" strokeWidth="2" />
    </g>
</g>
);
}

function Stepper({ step }) {
const last = TRACKING_STEPS.length - 1;
return (
<ol className="flex items-start" aria-label="Tahapan pesanan">
    {TRACKING_STEPS.map((s, i) => {
    const done = i < step || step === last;
    const current = i === step && step !== last;
    return (
        <li key={s.key} className="relative flex flex-1 flex-col items-center">
        {i > 0 && (
            <span
            className={`absolute right-1/2 top-[10px] h-1 w-full -translate-y-1/2 transition-colors duration-700 ${
                i <= step ? 'bg-primary' : 'bg-slate-200'
            }`}
            aria-hidden="true"
            />
        )}
        <span
            className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
            done ? 'bg-primary text-white' : current ? 'border-[5px] border-primary bg-white' : 'bg-slate-200'
            }`}
        >
            {done && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
        </span>
        <span
            className={`mt-2 px-0.5 text-center text-[11px] leading-tight sm:text-xs ${
            current ? 'font-semibold text-primary' : done ? 'font-medium text-slate-700' : 'text-slate-400'
            }`}
        >
            {s.label}
        </span>
        </li>
    );
    })}
</ol>
);
}

function Avatar({ name, filled }) {
return (
<span
    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${
    filled ? 'bg-primary text-white' : 'border-2 border-primary bg-tint text-primary'
    }`}
    aria-hidden="true"
>
    {name.charAt(0).toUpperCase()}
</span>
);
}

function CrewMember({ name, role, rating, filled }) {
return (
<div className="flex items-center gap-3">
    <Avatar name={name} filled={filled} />
    <div className="min-w-0">
    <p className="truncate text-sm font-bold text-slate-900">{name}</p>
    <p className="flex items-center gap-1 text-xs text-slate-500">
        {role} ·
        <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
        Rating {String(rating).replace('.', ',')}
    </p>
    </div>
</div>
);
}

export default function TrackingPage() {
const { activeOrder, advanceTrackingStep, cancelOrder, completeOrder } = useApp();
const navigate = useNavigate();
const [cancelOpen, setCancelOpen] = useState(false);

// ---------- Empty state ----------
if (!activeOrder) {
return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-6 pb-28 text-center md:pb-10">
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-tint text-primary">
        <MapPinned className="h-8 w-8" aria-hidden="true" />
    </span>
    <h1 className="mt-5 text-xl font-extrabold text-slate-900">Tidak ada pesanan aktif</h1>
    <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Belum ada pindahan yang bisa dilacak. Buat pesanan baru, lalu pantau posisi mover langsung di peta.
    </p>
    <Link
        to="/move"
        className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
    >
        Pesan Pindahan
    </Link>
    </main>
);
}

// ---------- Data turunan ----------
const order = activeOrder;
const step = order.statusStep;
const last = TRACKING_STEPS.length - 1;
const isDone = step === last;
const canCancel = step < 2;
const mover = order.mover;
const packId = `PK-${order.orderId.replace(/\D/g, '')}`;
const supplyList = (order.selectedSupplies ?? [])
.map((c) => `${SUPPLY_SHORT[c.id] ?? c.id} ×${c.quantity}`)
.join(' · ');
const hasBox = (order.selectedSupplies ?? []).some((c) => c.id === 'sup-box');
const etaText = [
'Segera berangkat',
'Tiba ±12 menit',
`Tiba ±${order.etaMinutes ?? 24} menit`,
'Sudah tiba',
][step];

const handleCancel = () => {
const res = cancelOrder();
setCancelOpen(false);
if (res.ok) navigate('/dashboard');
};

const handleComplete = () => {
const res = completeOrder();
if (res.ok) navigate('/dashboard');
};

return (
<main className="relative md:h-[calc(100vh-4rem)] md:overflow-hidden">
    {/* ================= PETA ================= */}
    <div className="relative h-72 sm:h-96 md:absolute md:inset-0 md:h-auto">
    <MockMap distanceKm={order.distanceKm} etaMinutes={order.etaMinutes} className="h-full w-full">
        <TruckLayer target={TRACKING_PROGRESS[step] / 100} />
    </MockMap>

    {/* Panel Simulasi Status */}
    <div className="absolute right-3 top-3 z-10 w-52 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-float backdrop-blur md:right-6 md:top-6 md:w-64">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-accent-dark">
        <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
        Simulasi Status
        </p>
        <p className="mt-1 hidden text-xs leading-snug text-slate-500 md:block">
        Mode Demo / Simulasi. Majukan status seolah mover memperbarui progres pesanan.
        </p>
        <p className="mt-2 text-xs text-slate-600">
        Saat ini: <strong className="text-slate-900">{TRACKING_STEPS[step].label}</strong>
        </p>
        <button
        type="button"
        onClick={advanceTrackingStep}
        disabled={isDone}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-slate-300"
        >
        {isDone ? (
            'Semua tahap selesai'
        ) : (
            <>
            Lanjut: {TRACKING_STEPS[step + 1].label}
            <ChevronsRight className="h-4 w-4" aria-hidden="true" />
            </>
        )}
        </button>
    </div>
    </div>

    {/* ================= BOTTOM MOVER CARD ================= */}
    <section
    className="relative z-10 -mt-5 rounded-t-3xl bg-white px-5 pb-24 pt-5 shadow-float md:absolute md:inset-x-6 md:bottom-6 md:mt-0 md:rounded-3xl md:border md:border-slate-200 md:p-6"
    aria-label="Detail mover dan status pesanan"
    >
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
        {TRACKING_STEPS[step].headline}
        </h1>
        <span className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-primary">{etaText}</span>
    </div>
    <p className="mt-1 text-xs text-slate-500">
        #{order.orderId} · {order.vehicle} · Total {formatRupiah(order.totalCost)}
    </p>

    <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.7fr)] md:gap-8">
        {/* Kru */}
        <div className="space-y-3">
        <CrewMember name={mover.driverName} role="Driver" rating={mover.rating} filled />
        <CrewMember name={mover.helperName} role="Handler" rating={mover.helperRating ?? 4.8} />
        </div>

        {/* Plat & ID pack supplies */}
        <div className="space-y-3">
        <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Plat Nomor</p>
            <span className="mt-1 inline-block rounded-lg border-2 border-slate-900 bg-canvas px-3 py-1 text-base font-extrabold tracking-wider text-slate-900">
            {mover.plateNumber}
            </span>
        </div>
        <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">ID Pack Supplies</p>
            <span className="mt-1 inline-block rounded-lg bg-tint px-3 py-1.5 text-sm font-bold text-primary">
            {packId}
            </span>
            <p className="mt-1 text-xs text-slate-500">{supplyList || 'Tanpa packing supplies'}</p>
            {hasBox && mover.boxId && (
            <p className="text-xs text-slate-500">Inventaris kardus: {mover.boxId}</p>
            )}
        </div>
        </div>

        {/* Stepper + aksi */}
        <div className="flex flex-col justify-between gap-5">
        <Stepper step={step} />
        <div className="flex flex-wrap justify-end gap-3">
            <button
            type="button"
            onClick={() => setCancelOpen(true)}
            disabled={!canCancel}
            title={canCancel ? undefined : 'Tidak bisa dibatalkan saat barang sudah diangkut'}
            className="flex-1 rounded-xl border-2 border-red-500 px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent md:flex-none"
            >
            Batalkan Pesanan
            </button>
            <button
            type="button"
            onClick={handleComplete}
            disabled={!isDone}
            title={isDone ? undefined : 'Aktif setelah status "Selesai"'}
            className="flex-1 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-300 md:flex-none"
            >
            Konfirmasi Selesai
            </button>
        </div>
        </div>
    </div>
    </section>

    {/* ================= DIALOG BATAL ================= */}
    {cancelOpen && (
    <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 animate-fade-in sm:items-center sm:p-4"
        role="alertdialog"
        aria-modal="true"
        aria-label="Batalkan pesanan"
    >
        <div className="w-full rounded-t-3xl bg-white p-6 shadow-float animate-slide-up sm:max-w-sm sm:rounded-3xl sm:animate-pop-in">
        <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Batalkan pesanan?</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Pesanan <strong>{order.orderId}</strong> akan dibatalkan dan{' '}
            <strong>{formatRupiah(order.totalCost)}</strong> dikembalikan ke Saldo MOVEMATE (simulasi).
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
            <button
            type="button"
            onClick={() => setCancelOpen(false)}
            className="rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
            Kembali
            </button>
            <button
            type="button"
            onClick={handleCancel}
            className="rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
            Ya, Batalkan
            </button>
        </div>
        </div>
    </div>
    )}
</main>
);
}