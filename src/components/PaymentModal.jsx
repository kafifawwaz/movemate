import { useEffect, useMemo, useRef, useState } from 'react';
import {
AlertCircle,
CheckCircle2,
Copy,
FlaskConical,
Landmark,
Loader2,
QrCode,
Wallet,
X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_VIRTUAL_ACCOUNT, PAYMENT_METHODS, formatRupiah } from '../data/mockData';

const METHOD_ICONS = { qris: QrCode, va: Landmark, wallet: Wallet };

/* ---------- QR dummy (deterministik, murni SVG, tanpa library) ---------- */
function QrDummy({ seed = 'MOVEMATE' }) {
const size = 25;
const cells = useMemo(() => {
let h = 0;
for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
const rnd = () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return h / 4294967296;
};
const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
const out = [];
for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
    if (!inFinder(x, y) && rnd() > 0.52) out.push([x, y]);
    }
}
return out;
}, [seed]);

const Finder = ({ x, y }) => (
<g transform={`translate(${x} ${y})`}>
    <rect width="7" height="7" fill="#0F172A" />
    <rect x="1" y="1" width="5" height="5" fill="#fff" />
    <rect x="2" y="2" width="3" height="3" fill="#0F172A" />
</g>
);

return (
<svg
    viewBox="-1 -1 27 27"
    className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-1"
    role="img"
    aria-label="QR code simulasi QRIS"
    shapeRendering="crispEdges"
>
    <rect x="-1" y="-1" width="27" height="27" fill="#fff" />
    {cells.map(([x, y]) => (
    <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0F172A" />
    ))}
    <Finder x={0} y={0} />
    <Finder x={size - 7} y={0} />
    <Finder x={0} y={size - 7} />
</svg>
);
}

/**
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - amount: number — total yang dibayar
 * - title: string — judul transaksi (mis. "Pemesanan Jasa Pindahan")
 * - details: [{ label, value }] — rincian opsional
 * - onPaid: (trx) => void — dipanggil SEGERA setelah pembayaran sukses (mutasi data: buat order / tandai Sold)
 * - onDone: (trx) => void — dipanggil 2 detik kemudian (pindah halaman)
 */
export default function PaymentModal({
open,
onClose,
amount,
title,
details = [],
onPaid,
onDone,
}) {
const { balance, processPayment, showToast } = useApp();
const [method, setMethod] = useState('qris');
const [phase, setPhase] = useState('select'); // select | processing | success
const [error, setError] = useState('');
const [trx, setTrx] = useState(null);

const timers = useRef([]);
const onPaidRef = useRef(onPaid);
const onDoneRef = useRef(onDone);
onPaidRef.current = onPaid;
onDoneRef.current = onDone;

const clearTimers = () => {
timers.current.forEach((t) => window.clearTimeout(t));
timers.current = [];
};

// Reset state setiap kali modal dibuka
useEffect(() => {
if (open) {
    setMethod('qris');
    setPhase('select');
    setError('');
    setTrx(null);
}
return clearTimers;
}, [open]);

// Kunci scroll body + tutup dengan Escape (kecuali saat memproses)
useEffect(() => {
if (!open) return undefined;
const prev = document.body.style.overflow;
document.body.style.overflow = 'hidden';
const onKey = (e) => {
    if (e.key === 'Escape' && phase === 'select') onClose?.();
};
document.addEventListener('keydown', onKey);
return () => {
    document.body.style.overflow = prev;
    document.removeEventListener('keydown', onKey);
};
}, [open, phase, onClose]);

if (!open) return null;

const insufficient = method === 'wallet' && balance < amount;

const handleCopy = async () => {
try {
    await navigator.clipboard?.writeText(DEMO_VIRTUAL_ACCOUNT.replace(/\s/g, ''));
} catch {
    /* clipboard bisa diblokir; tetap tampilkan toast untuk simulasi */
}
showToast('Nomor Virtual Account disalin.');
};

const handlePay = () => {
setError('');
if (insufficient) {
    setError(
    `Saldo tidak cukup. Saldo kamu ${formatRupiah(balance)}, dibutuhkan ${formatRupiah(amount)}. Pilih metode lain.`
    );
    return;
}

setPhase('processing');
const delay = 1000 + Math.random() * 500; // 1,0 – 1,5 detik

timers.current.push(
    window.setTimeout(() => {
    const result = processPayment({ title, amount, method });
    if (!result.ok) {
        setError(result.error);
        setPhase('select');
        return;
    }
    setTrx(result.trx);
    setPhase('success');
    onPaidRef.current?.(result.trx);

    // Pengalihan halaman otomatis setelah 2 detik
    timers.current.push(
        window.setTimeout(() => onDoneRef.current?.(result.trx), 2000)
    );
    }, delay)
);
};

const handleSkipWait = () => {
clearTimers();
onDoneRef.current?.(trx);
};

const payLabel =
method === 'wallet' ? 'Bayar Sekarang' : 'Saya Sudah Bayar (Simulasi)';
const selectedMethod = PAYMENT_METHODS.find((m) => m.id === method);

return (
<div
    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 animate-fade-in sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Pembayaran"
>
    <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-float animate-slide-up sm:max-w-md sm:rounded-3xl sm:animate-pop-in">
    {/* ================= SUCCESS ================= */}
    {phase === 'success' && trx && (
        <div className="px-6 pb-6 pt-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Pembayaran Berhasil</h2>
        <p className="mt-1 text-sm text-slate-500">Terima kasih, transaksimu sudah tercatat.</p>

        <dl className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Kode Transaksi</dt>
            <dd className="font-semibold text-slate-900">{trx.id}</dd>
            </div>
            <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Nominal</dt>
            <dd className="font-semibold text-slate-900">{formatRupiah(Math.abs(trx.amount))}</dd>
            </div>
            <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Metode</dt>
            <dd className="font-semibold text-slate-900">{trx.method}</dd>
            </div>
            <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Status</dt>
            <dd>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {trx.status}
                </span>
            </dd>
            </div>
        </dl>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Mengalihkan halaman...
        </p>
        <button
            type="button"
            onClick={handleSkipWait}
            className="mt-3 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
        >
            Lanjutkan
        </button>
        </div>
    )}

    {/* ================= PROCESSING ================= */}
    {phase === 'processing' && (
        <div className="px-6 py-16 text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" aria-hidden="true" />
        <p className="mt-5 text-base font-semibold text-slate-900">Memverifikasi pembayaran...</p>
        <p className="mt-1 text-sm text-slate-500">Mohon tunggu sebentar.</p>
        </div>
    )}

    {/* ================= SELECT ================= */}
    {phase === 'select' && (
        <>
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 pb-4 pt-5">
            <div>
            <h2 className="text-lg font-bold text-slate-900">Pembayaran</h2>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                Mode Demo / Simulasi
            </span>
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

        <div className="space-y-5 px-6 py-5">
            {/* Ringkasan tagihan */}
            <div className="rounded-2xl bg-tint p-4">
            <p className="text-xs font-medium text-primary-700">{title}</p>
            {details.length > 0 && (
                <dl className="mt-2 space-y-1 text-xs text-slate-600">
                {details.map((d) => (
                    <div key={d.label} className="flex justify-between gap-4">
                    <dt>{d.label}</dt>
                    <dd className="font-medium text-slate-800">{d.value}</dd>
                    </div>
                ))}
                </dl>
            )}
            <div className="mt-3 flex items-end justify-between border-t border-primary/20 pt-3">
                <span className="text-sm font-semibold text-slate-900">Total Bayar</span>
                <span className="text-xl font-extrabold text-primary">{formatRupiah(amount)}</span>
            </div>
            </div>

            {/* Pilihan metode */}
            <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pilih Metode Pembayaran
            </p>
            <div className="space-y-2">
                {PAYMENT_METHODS.map((m) => {
                const Icon = METHOD_ICONS[m.id];
                const active = method === m.id;
                return (
                    <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                        setMethod(m.id);
                        setError('');
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${
                        active
                        ? 'border-primary bg-tint/60'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                    aria-pressed={active}
                    >
                    <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                    >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900">{m.label}</span>
                        <span className="block truncate text-xs text-slate-500">
                        {m.id === 'wallet'
                            ? `Saldo tersedia ${formatRupiah(balance)}`
                            : m.description}
                        </span>
                    </span>
                    <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? 'border-primary' : 'border-slate-300'
                        }`}
                    >
                        {active && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </span>
                    </button>
                );
                })}
            </div>
            </div>

            {/* Detail per metode */}
            <div className="rounded-2xl border border-slate-200 p-4">
            {method === 'qris' && (
                <div className="flex flex-col items-center text-center">
                <QrDummy seed={`MOVEMATE-${title}-${amount}`} />
                <p className="mt-3 text-sm font-semibold text-slate-900">QRIS (Simulasi Internal)</p>
                <p className="text-xs text-slate-500">
                    Kode QR ini hanya ilustrasi dan tidak bisa discan aplikasi bank.
                </p>
                </div>
            )}

            {method === 'va' && (
                <div>
                <p className="text-xs font-medium text-slate-500">Nomor Virtual Account (BCA)</p>
                <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                    <span className="font-mono text-base font-bold tracking-wider text-slate-900">
                    {DEMO_VIRTUAL_ACCOUNT}
                    </span>
                    <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-700"
                    >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin
                    </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                    Nomor tiruan untuk simulasi. Tidak ada transfer bank yang sebenarnya.
                </p>
                </div>
            )}

            {method === 'wallet' && (
                <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <dt className="text-slate-500">Saldo saat ini</dt>
                    <dd className="font-semibold text-slate-900">{formatRupiah(balance)}</dd>
                </div>
                <div className="flex justify-between">
                    <dt className="text-slate-500">Total bayar</dt>
                    <dd className="font-semibold text-slate-900">-{formatRupiah(amount)}</dd>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2">
                    <dt className="text-slate-500">Sisa saldo</dt>
                    <dd
                    className={`font-bold ${insufficient ? 'text-red-600' : 'text-primary'}`}
                    >
                    {insufficient ? 'Tidak cukup' : formatRupiah(balance - amount)}
                    </dd>
                </div>
                </dl>
            )}
            </div>

            {error && (
            <div
                className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                role="alert"
            >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
            </div>
            )}

            <button
            type="button"
            onClick={handlePay}
            disabled={insufficient}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
            {insufficient ? 'Saldo Tidak Cukup' : `${payLabel} · ${formatRupiah(amount)}`}
            </button>
            <p className="text-center text-[11px] text-slate-400">
            Metode: {selectedMethod?.label}. Tidak ada transaksi perbankan riil.
            </p>
        </div>
        </>
    )}
    </div>
</div>
);
}