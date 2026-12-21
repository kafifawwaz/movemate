import { Link } from 'react-router-dom';
import { ArrowRight, Check, MapPin, PackagePlus, Store, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRACKING_STEPS, formatRupiah } from '../data/mockData';
import { formatDateShort } from '../utils/date';

const SERVICES = [
{
to: '/move',
icon: Truck,
title: 'Pesan Pindahan',
desc: 'Mover + packing supplies, lacak truk real-time di peta.',
cta: 'Mulai pesan',
},
{
to: '/sell',
icon: PackagePlus,
title: 'Jual Barang (Sell My Stuff)',
desc: 'Ajukan barang tak terpakai, kami jemput dan jualkan untukmu.',
cta: 'Ajukan barang',
},
{
to: '/marketplace',
icon: Store,
title: 'Marketplace Barang Bekas',
desc: 'Cari kasur, kipas, rak buku, dan lainnya dari sesama pengguna.',
cta: 'Jelajahi katalog',
},
];

const STEP_NOTES = [
'Mover sudah menerima pesananmu dan sedang bersiap berangkat.',
'Estimasi tiba di lokasi jemput: ±12 menit lagi',
'Barang sedang diangkut menuju lokasi tujuan.',
'Barang sudah tiba. Buka halaman pelacakan untuk konfirmasi penyelesaian.',
];

function OrderStepper({ step }) {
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
            className={`absolute right-1/2 top-[10px] h-1 w-full -translate-y-1/2 ${
                i <= step ? 'bg-primary' : 'bg-slate-200'
            }`}
            aria-hidden="true"
            />
        )}
        <span
            className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full ${
            done
                ? 'bg-primary text-white'
                : current
                ? 'border-[5px] border-primary bg-white'
                : 'bg-slate-200'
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

export default function DashboardPage() {
const { user, activeOrder } = useApp();
const firstName = user.name.split(' ')[0];

return (
<div className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
    {/* ================= HERO ================= */}
    <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-white sm:px-10 sm:py-12">
    <div
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 sm:h-80 sm:w-80"
        aria-hidden="true"
    />
    <div className="relative max-w-xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Halo, {firstName}! Mau pindah hari ini?
        </h1>
        <p className="mt-2 text-sm text-white/85 sm:text-base">
        Pesan mover, beli packing supplies, atau jual barang bekasmu, semua dalam satu tempat.
        </p>
        <Link
        to="/move"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-tint"
        >
        Pesan Pindahan
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
    </div>
    </section>

    {/* ================= KARTU LAYANAN ================= */}
    <section className="mt-5 grid gap-4 md:grid-cols-3" aria-label="Layanan">
    {SERVICES.map(({ to, icon: Icon, title, desc, cta }) => (
        <Link
        key={to}
        to={to}
        className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
        >
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-tint text-primary">
            <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{desc}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
            {cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        </Link>
    ))}
    </section>

    {/* ================= PESANAN AKTIF ================= */}
    <section className="mt-5" aria-label="Pesanan aktif">
    {activeOrder ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Pesanan Aktif</h2>
            <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                activeOrder.statusStep === TRACKING_STEPS.length - 1
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-tint text-primary'
            }`}
            >
            {TRACKING_STEPS[activeOrder.statusStep].label}
            </span>
        </div>

        <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
            #{activeOrder.orderId} · {formatDateShort(activeOrder.date)}, {activeOrder.time} ·{' '}
            {activeOrder.vehicle} · Tim Mover: {activeOrder.mover.driverName.split(' ')[0]} &amp;{' '}
            {activeOrder.mover.helperName.split(' ')[0]}
        </p>

        <div className="mt-3 flex flex-col gap-1.5 text-sm font-semibold text-slate-900 sm:flex-row sm:items-center sm:gap-3">
            <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {activeOrder.pickup}
            </span>
            <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" aria-hidden="true" />
            <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            {activeOrder.destination}
            </span>
        </div>

        <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1fr_auto] lg:gap-10">
            <div>
            <OrderStepper step={activeOrder.statusStep} />
            <p className="mt-4 text-xs text-slate-500">{STEP_NOTES[activeOrder.statusStep]}</p>
            </div>
            <div className="flex flex-col gap-2 lg:items-end">
            <p className="text-xs text-slate-500">
                Total dibayar{' '}
                <span className="font-bold text-slate-900">{formatRupiah(activeOrder.totalCost)}</span>
            </p>
            <Link
                to="/tracking"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
            >
                Lacak Pesanan
            </Link>
            </div>
        </div>
        </div>
    ) : (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-tint text-primary">
            <Truck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Belum ada pesanan aktif</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Pesanan pindahanmu akan muncul di sini lengkap dengan pelacakan real-time di peta.
        </p>
        <Link
            to="/move"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
        >
            Pesan Pindahan Baru
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        </div>
    )}
    </section>
</div>
);
}