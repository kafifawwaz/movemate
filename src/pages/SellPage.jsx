import { useRef, useState } from 'react';
import {
AlertCircle,
CalendarDays,
Clock,
FlaskConical,
ImagePlus,
PackageOpen,
RotateCcw,
Trash2,
X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRICING, formatRupiah } from '../data/mockData';
import { formatDateShort, tomorrowISO } from '../utils/date';

const MIN_PHOTOS = 3;
const MAX_PHOTOS = 6;
const MAX_BYTES = 5 * 1024 * 1024;
const CONDITIONS = ['Seperti Baru', 'Baik', 'Layak Pakai'];

const STATUS = {
PENDING: { label: 'Pending Review', cls: 'bg-accent-light text-accent-dark ring-1 ring-accent/50' },
APPROVED: { label: 'Disetujui', cls: 'bg-emerald-100 text-emerald-700' },
REJECTED: { label: 'Ditolak', cls: 'bg-red-100 text-red-700' },
SCHEDULED: { label: 'Jemput Terjadwal', cls: 'bg-tint text-primary' },
};

const inputCls =
'w-full rounded-xl border border-slate-200 bg-canvas px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20';

const labelCls = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500';

// ---------- Foto contoh (SVG inline, aman dari broken image) ----------
const svgUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

function samplePhoto(label, bg, accent) {
return svgUri(
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270">
    <rect width="360" height="270" fill="${bg}"/>
    <rect x="95" y="60" width="170" height="120" rx="12" fill="${accent}" opacity="0.85"/>
    <rect x="95" y="60" width="170" height="26" rx="12" fill="#1E6091" opacity="0.9"/>
    <rect x="130" y="180" width="12" height="36" fill="#475569"/>
    <rect x="218" y="180" width="12" height="36" fill="#475569"/>
    <text x="180" y="248" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#1E6091">${label}</text>
</svg>`
);
}

const SAMPLE_PHOTOS = [
{ id: 'sample-0', name: 'Contoh: tampak depan', src: samplePhoto('Tampak depan', '#E0F2FE', '#7DB4D9'), sample: true },
{ id: 'sample-1', name: 'Contoh: tampak samping', src: samplePhoto('Tampak samping', '#DCFCE7', '#86C9A1'), sample: true },
{ id: 'sample-2', name: 'Contoh: detail kondisi', src: samplePhoto('Detail kondisi', '#FEF3C7', '#E7C26A'), sample: true },
];

// Perkecil foto unggahan agar muat di localStorage
function fileToThumb(file, maxSide = 360) {
return new Promise((resolve, reject) => {
const url = URL.createObjectURL(file);
const img = new Image();
img.onload = () => {
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    resolve(canvas.toDataURL('image/jpeg', 0.72));
};
img.onerror = () => {
    URL.revokeObjectURL(url);
    reject(new Error('Gagal membaca gambar'));
};
img.src = url;
});
}

const dateOnly = (iso) => formatDateShort(iso).split(', ')[1] ?? iso;

function DemoBadge() {
return (
<span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30">
    <FlaskConical className="h-3 w-3" aria-hidden="true" />
    Mode Demo / Simulasi
</span>
);
}

// ---------- Modal pilih jadwal jemput ----------
function PickupModal({ request, onClose, onConfirm }) {
const [date, setDate] = useState(tomorrowISO());
const [time, setTime] = useState('10:00');
const [error, setError] = useState('');

const submit = () => {
if (!date || date < tomorrowISO()) {
    setError('Pilih tanggal mulai besok.');
    return;
}
if (!time) {
    setError('Pilih jam jemput.');
    return;
}
const res = onConfirm(request.id, formatDateShort(date), `${time} WIB`);
if (!res.ok) setError(res.error);
};

return (
<div
    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 animate-fade-in sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Pilih jadwal jemput"
>
    <div className="w-full rounded-t-3xl bg-white p-6 shadow-float animate-slide-up sm:max-w-sm sm:rounded-3xl sm:animate-pop-in">
    <div className="flex items-start justify-between gap-3">
        <div>
        <h2 className="text-lg font-bold text-slate-900">Pilih Jadwal Jemput</h2>
        <p className="mt-0.5 text-sm text-slate-500">{request.title}</p>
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

    <div className="mt-5 grid grid-cols-[1.4fr_1fr] gap-2">
        <div className="relative">
        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
            type="date"
            value={date}
            min={tomorrowISO()}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Tanggal jemput"
            className={`${inputCls} pl-9`}
        />
        </div>
        <div className="relative">
        <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-label="Jam jemput (WIB)"
            className={`${inputCls} pl-9`}
        />
        </div>
    </div>

    {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
        {error}
        </p>
    )}

    <button
        type="button"
        onClick={submit}
        className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
    >
        Konfirmasi Jadwal
    </button>
    </div>
</div>
);
}

export default function SellPage() {
const { sellRequests, submitSellRequest, resolveSellRequest, scheduleSellPickup, showToast } = useApp();

const formRef = useRef(null);
const [photos, setPhotos] = useState([]);
const [busy, setBusy] = useState(false);
const [title, setTitle] = useState('');
const [description, setDescription] = useState('');
const [condition, setCondition] = useState('Seperti Baru');
const [price, setPrice] = useState('');
const [error, setError] = useState('');
const [pickupFor, setPickupFor] = useState(null);

const priceNum = Number(price) || 0;
const netAmount = Math.round(priceNum * (1 - PRICING.sellCommissionRate));
const commissionPct = Math.round(PRICING.sellCommissionRate * 100);

// ---------- Foto ----------
const handleFiles = async (e) => {
const files = Array.from(e.target.files ?? []);
e.target.value = '';
if (!files.length) return;

const slots = MAX_PHOTOS - photos.length;
if (slots <= 0) {
    showToast(`Maksimal ${MAX_PHOTOS} foto.`, 'error');
    return;
}

const accepted = [];
for (const f of files) {
    if (!['image/jpeg', 'image/png'].includes(f.type)) {
    showToast(`"${f.name}" dilewati: hanya JPG / PNG.`, 'error');
    } else if (f.size > MAX_BYTES) {
    showToast(`"${f.name}" dilewati: melebihi 5 MB.`, 'error');
    } else {
    accepted.push(f);
    }
}
if (accepted.length > slots) showToast(`Hanya ${slots} foto pertama yang ditambahkan.`, 'info');

setBusy(true);
try {
    const thumbs = await Promise.all(
    accepted.slice(0, slots).map(async (f) => ({
        id: `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        src: await fileToThumb(f),
        sample: false,
    }))
    );
    setPhotos((prev) => [...prev, ...thumbs]);
    setError('');
} catch {
    showToast('Sebagian foto gagal dibaca. Coba file lain.', 'error');
} finally {
    setBusy(false);
}
};

const useSamplePhotos = () => {
setPhotos((prev) => [...prev.filter((p) => !p.sample), ...SAMPLE_PHOTOS].slice(0, MAX_PHOTOS));
setError('');
showToast('3 foto contoh ditambahkan.', 'info');
};

const removePhoto = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id));

// ---------- Submit ----------
const handleSubmit = (e) => {
e.preventDefault();
if (photos.length < MIN_PHOTOS) {
    setError(`Unggah minimal ${MIN_PHOTOS} foto dari sudut berbeda, atau pakai foto contoh.`);
    return;
}
if (!title.trim()) {
    setError('Nama barang wajib diisi.');
    return;
}
if (priceNum <= 0) {
    setError('Masukkan harga jual lebih dari 0.');
    return;
}
const res = submitSellRequest({
    title,
    description,
    condition,
    proposedPrice: priceNum,
    photos: photos.slice(0, 3).map((p) => p.src),
});
if (!res.ok) {
    setError(res.error);
    return;
}
setError('');
setPhotos([]);
setTitle('');
setDescription('');
setCondition('Seperti Baru');
setPrice('');
};

const handleReapply = (r) => {
setTitle(r.title);
setDescription(r.description ?? '');
setCondition(r.condition);
setPrice(String(r.proposedPrice));
setError('');
formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
showToast('Data pengajuan lama dimuat. Tambahkan foto yang lebih jelas.', 'info');
};

const pickupRequest = sellRequests.find((r) => r.id === pickupFor);

return (
<main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
    <div className="flex flex-wrap items-center gap-3">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Sell My Stuff</h1>
    <DemoBadge />
    </div>
    <p className="mt-1 text-sm text-slate-500">
    Ajukan barang tak terpakai. Tim kami cek, jemput, dan jualkan di marketplace.
    </p>

    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
    {/* ================= FORM ================= */}
    <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6"
    >
        <h2 className="text-lg font-bold text-slate-900">Form Pengajuan</h2>

        {/* Upload */}
        <div className="mt-4">
        <label className="flex cursor-pointer flex-col items-center rounded-2xl border border-primary/40 bg-tint px-4 py-6 text-center transition-colors focus-within:ring-2 focus-within:ring-primary/30 hover:bg-tint-dark/60">
            <input
            type="file"
            accept="image/png,image/jpeg"
            multiple
            onChange={handleFiles}
            className="sr-only"
            />
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-2 text-sm font-bold text-primary">
            {busy ? 'Memproses foto...' : 'Upload foto barang'}
            </span>
            <span className="mt-0.5 text-xs text-slate-600">
            JPG / PNG, maks. 5 MB, minimal {MIN_PHOTOS} foto dari sudut berbeda
            </span>
        </label>

        <div className="mt-2 flex items-center justify-between gap-3">
            <button
            type="button"
            onClick={useSamplePhotos}
            className="text-xs font-semibold text-primary hover:underline"
            >
            Pakai Foto Contoh
            </button>
            <span
            className={`text-xs ${photos.length >= MIN_PHOTOS ? 'font-semibold text-emerald-600' : 'text-slate-500'}`}
            >
            {photos.length}/{MAX_PHOTOS} foto · minimal {MIN_PHOTOS}
            </span>
        </div>

        {photos.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {photos.map((p) => (
                <li
                key={p.id}
                className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                >
                <img src={p.src} alt={p.name} className="h-full w-full object-cover" />
                <button
                    type="button"
                    onClick={() => removePhoto(p.id)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white transition-colors hover:bg-red-600"
                    aria-label={`Hapus ${p.name}`}
                >
                    <Trash2 className="h-3 w-3" />
                </button>
                </li>
            ))}
            </ul>
        )}
        </div>

        <div className="mt-5 space-y-4">
        <div>
            <label htmlFor="sell-title" className={labelCls}>
            Nama Barang
            </label>
            <input
            id="sell-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Kipas angin Miyako 16 inci"
            className={inputCls}
            />
        </div>

        <div>
            <label htmlFor="sell-desc" className={labelCls}>
            Deskripsi
            </label>
            <textarea
            id="sell-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Ceritakan kondisi, usia pemakaian, dan kelengkapan barang."
            className={`${inputCls} resize-none`}
            />
        </div>

        <div>
            <span className={labelCls}>Kondisi</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Kondisi barang">
            {CONDITIONS.map((c) => {
                const active = condition === c;
                return (
                <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCondition(c)}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                        ? 'border-primary bg-tint text-primary'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                >
                    {c}
                </button>
                );
            })}
            </div>
        </div>

        <div>
            <label htmlFor="sell-price" className={labelCls}>
            Harga Jual
            </label>
            <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                Rp
            </span>
            <input
                id="sell-price"
                type="text"
                inputMode="numeric"
                value={price ? Number(price).toLocaleString('id-ID') : ''}
                onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 9))}
                placeholder="150.000"
                className={`${inputCls} pl-10 font-semibold`}
            />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
            Kamu menerima {100 - commissionPct}% dari harga jual (komisi MOVEMATE {commissionPct}%) ={' '}
            <strong className="text-slate-800">{formatRupiah(netAmount)}</strong>
            </p>
        </div>
        </div>

        {error && (
        <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
        </p>
        )}

        <button
        type="submit"
        disabled={busy}
        className="mt-5 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-wait disabled:bg-slate-300"
        >
        Ajukan Penjualan
        </button>
    </form>

    {/* ================= STATUS PENGAJUAN ================= */}
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6" aria-label="Status pengajuan">
        <h2 className="text-lg font-bold text-slate-900">Status Pengajuan</h2>

        {sellRequests.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-slate-200 px-6 py-12 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-tint text-primary">
            <PackageOpen className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-900">Belum ada pengajuan</p>
            <p className="mt-1 text-xs text-slate-500">Pengajuan barangmu akan muncul di sini beserta statusnya.</p>
        </div>
        ) : (
        <ul className="mt-4 space-y-3">
            {sellRequests.map((r) => {
            const st = STATUS[r.status] ?? STATUS.PENDING;
            const thumb = r.photos?.[0];
            return (
                <li key={r.id} className="rounded-2xl border border-slate-200 bg-canvas p-4">
                <div className="flex items-start gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-tint text-[10px] font-bold text-primary">
                    {thumb ? (
                        <img src={thumb} alt="" className="h-full w-full object-cover" />
                    ) : (
                        <PackageOpen className="h-6 w-6" aria-hidden="true" />
                    )}
                    </div>
                    <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>
                        {st.label}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        {formatRupiah(r.proposedPrice)} · {r.condition} · Diajukan {dateOnly(r.submittedAt)}
                    </p>
                    </div>
                </div>

                {r.status === 'REJECTED' ? (
                    <div className="mt-3 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700">
                    Alasan: {r.notes}
                    <br />
                    Silakan ajukan ulang dengan foto yang lebih jelas.
                    </div>
                ) : (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">{r.notes}</p>
                )}

                {r.status === 'APPROVED' && (
                    <button
                    type="button"
                    onClick={() => setPickupFor(r.id)}
                    className="mt-3 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
                    >
                    Pilih Jadwal Jemput
                    </button>
                )}

                {r.status === 'REJECTED' && (
                    <button
                    type="button"
                    onClick={() => handleReapply(r)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Ajukan Ulang
                    </button>
                )}

                {r.status === 'PENDING' && (
                    <div className="mt-3 rounded-xl border border-dashed border-accent/60 bg-accent-light/50 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-accent-dark">
                        <FlaskConical className="h-3 w-3" aria-hidden="true" />
                        Simulasi Kurator
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <button
                        type="button"
                        onClick={() => resolveSellRequest(r.id, 'APPROVED')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                        >
                        Setujui (simulasi)
                        </button>
                        <button
                        type="button"
                        onClick={() =>
                            resolveSellRequest(
                            r.id,
                            'REJECTED',
                            'Foto kurang jelas dan kondisi barang belum memenuhi standar kebersihan.'
                            )
                        }
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                        >
                        Tolak (simulasi)
                        </button>
                    </div>
                    </div>
                )}
                </li>
            );
            })}
        </ul>
        )}
    </section>
    </div>

    {pickupRequest && (
    <PickupModal
        request={pickupRequest}
        onClose={() => setPickupFor(null)}
        onConfirm={(id, date, time) => {
        const res = scheduleSellPickup(id, date, time);
        if (res.ok) setPickupFor(null);
        return res;
        }}
    />
    )}
</main>
);
}