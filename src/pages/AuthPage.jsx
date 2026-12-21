import { useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, FlaskConical, LogIn, Package, Truck, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNT } from '../data/mockData';

const TABS = [
{ id: 'signin', label: 'Sign In' },
{ id: 'register', label: 'Register' },
];

const SELLING_POINTS = [
{ icon: Truck, text: 'Mover & pelacakan real-time di peta' },
{ icon: Package, text: 'Box, bubble wrap & lakban diantar sekalian' },
{ icon: Wallet, text: 'Jual barang bekas, saldo cair ke rekeningmu' },
];

const inputCls =
'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20';

// Animasi masuk form (arah mengikuti arah perpindahan tab)
const FORM_ANIMATION_CSS = `
@keyframes authFormInRight {
from { opacity: 0; transform: translateX(24px); }
to   { opacity: 1; transform: translateX(0); }
}
@keyframes authFormInLeft {
from { opacity: 0; transform: translateX(-24px); }
to   { opacity: 1; transform: translateX(0); }
}
.auth-form-in-right { animation: authFormInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
.auth-form-in-left  { animation: authFormInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
`;

function Field({ id, label, children, right }) {
return (
<div>
    <div className="mb-1.5 flex items-center justify-between">
    <label htmlFor={id} className="text-sm font-semibold text-slate-900">
        {label}
    </label>
    {right}
    </div>
    {children}
</div>
);
}

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
const [show, setShow] = useState(false);
return (
<div className="relative">
    <input
    id={id}
    type={show ? 'text' : 'password'}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    autoComplete={autoComplete}
    className={`${inputCls} pr-11`}
    />
    <button
    type="button"
    onClick={() => setShow((v) => !v)}
    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
    aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
    >
    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
</div>
);
}

function DemoBadge() {
return (
<span className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30">
    <FlaskConical className="h-3 w-3" aria-hidden="true" />
    Mode Demo / Simulasi
</span>
);
}

/* ============================================================
Tab dengan pill yang meluncur
============================================================ */
function AuthTabs({ tab, onChange }) {
const tabRefs = useRef({});
const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
const [animate, setAnimate] = useState(false);

// Ukur tombol aktif (sebelum paint, supaya tidak ada kedipan posisi)
useLayoutEffect(() => {
const measure = () => {
    const el = tabRefs.current[tab];
    if (!el) return;
    setPill((p) =>
    p.ready && p.left === el.offsetLeft && p.width === el.offsetWidth
        ? p
        : { left: el.offsetLeft, width: el.offsetWidth, ready: true }
    );
};
measure();

window.addEventListener('resize', measure);
document.fonts?.ready?.then(measure);
return () => window.removeEventListener('resize', measure);
}, [tab]);

// Nyalakan transisi setelah posisi awal terpasang (agar tidak meluncur dari kiri saat pertama dimuat)
useLayoutEffect(() => {
if (pill.ready && !animate) {
    const id = window.requestAnimationFrame(() => setAnimate(true));
    return () => window.cancelAnimationFrame(id);
}
return undefined;
}, [pill.ready, animate]);

return (
<div
    role="tablist"
    aria-label="Pilih Masuk atau Daftar"
    className="relative inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-card"
>
    <span
    aria-hidden="true"
    className={`pointer-events-none absolute bottom-1 top-1 rounded-full bg-primary shadow-sm ${
        animate ? 'transition-all duration-300 ease-in-out' : ''
    } ${pill.ready ? 'opacity-100' : 'opacity-0'}`}
    style={{ left: pill.left, width: pill.width }}
    />
    {TABS.map((t) => (
    <button
        key={t.id}
        ref={(el) => {
        tabRefs.current[t.id] = el;
        }}
        role="tab"
        id={`tab-${t.id}`}
        type="button"
        aria-selected={tab === t.id}
        aria-controls={`panel-${t.id}`}
        onClick={() => onChange(t.id)}
        className={`relative z-10 rounded-full px-6 py-2 text-sm font-semibold transition-colors duration-300 ${
        tab === t.id ? 'text-white' : 'text-slate-600 hover:text-primary'
        }`}
    >
        {t.label}
    </button>
    ))}
</div>
);
}

export default function AuthPage() {
const { isAuthenticated, login, loginDemo, register, showToast } = useApp();
const navigate = useNavigate();

const [tab, setTab] = useState('signin'); // signin | register
const [direction, setDirection] = useState('right'); // arah slide form
const [error, setError] = useState('');
const [loginForm, setLoginForm] = useState({ email: '', password: '' });
const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', password: '', address: '' });

if (isAuthenticated) return <Navigate to="/dashboard" replace />;

const switchTab = (next) => {
if (next === tab) return;
setDirection(next === 'register' ? 'right' : 'left');
setTab(next);
setError('');
};

const handleLogin = (e) => {
e.preventDefault();
const res = login(loginForm.email, loginForm.password);
if (!res.ok) {
    setError(res.error);
    return;
}
setError('');
navigate('/dashboard', { replace: true });
};

const handleDemo = () => {
loginDemo();
navigate('/dashboard', { replace: true });
};

const handleRegister = (e) => {
e.preventDefault();
const res = register(regForm);
if (!res.ok) {
    setError(res.error);
    return;
}
setError('');
navigate('/dashboard', { replace: true });
};

const setReg = (key) => (e) => setRegForm((f) => ({ ...f, [key]: e.target.value }));
const formAnim = direction === 'right' ? 'auth-form-in-right' : 'auth-form-in-left';

return (
<div className="min-h-screen bg-canvas lg:grid lg:h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:overflow-hidden">
    <style>{FORM_ANIMATION_CSS}</style>

    {/* ================= PANEL MEREK (kiri, tetap kokoh) ================= */}
    <aside className="relative overflow-hidden bg-primary px-6 pb-10 pt-8 text-white lg:flex lg:h-screen lg:flex-col lg:px-12 lg:py-10 xl:px-16">
    <div
        className="pointer-events-none absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-white/10"
        aria-hidden="true"
    />

    {/* Logo */}
    <div className="relative flex shrink-0 items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl font-extrabold text-primary">
        M
        </span>
        <span className="text-xl font-extrabold tracking-tight">MOVEMATE</span>
    </div>

    {/* Konten tengah: headline + deskripsi + poin */}
    <div className="relative mt-10 w-full max-w-md lg:my-auto lg:mt-0 lg:py-8">
        <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
        Pindahan kost
        <br />
        jadi ringan,
        <br />
        barang bekas
        <br />
        jadi cuan.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-white/80">
        Layanan pindahan kost, apartemen, dan rumah, lengkap dengan packing supplies serta jual-beli barang
        bekas.
        </p>

        <ul className="mt-8 hidden space-y-4 lg:block">
        {SELLING_POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-medium text-white/90">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            {text}
            </li>
        ))}
        </ul>
    </div>

    {/* Penyeimbang agar konten tetap di tengah vertikal (setinggi blok logo) */}
    <div className="hidden h-11 shrink-0 lg:block" aria-hidden="true" />
    </aside>

    {/* ================= PANEL FORMULIR (kanan, satu-satunya yang scroll) ================= */}
    <main className="flex min-h-0 flex-col lg:h-screen lg:overflow-y-auto">
    {/* Tab */}
    <div className="flex shrink-0 justify-center px-4 pt-6 lg:justify-end lg:px-10 lg:pt-8">
        <AuthTabs tab={tab} onChange={switchTab} />
    </div>

    {/* m-auto: form di tengah bila muat, dan bisa di-scroll penuh bila lebih tinggi dari layar */}
    <div className="flex flex-1 px-4 py-8 sm:py-10">
        <div className="m-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <DemoBadge />

        {tab === 'signin' ? (
            <form
            key="signin"
            role="tabpanel"
            id="panel-signin"
            aria-labelledby="tab-signin"
            onSubmit={handleLogin}
            className={`mt-3 ${formAnim}`}
            noValidate
            >
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Selamat datang kembali</h2>
            <p className="mt-1 text-sm text-slate-500">Masuk untuk pesan pindahan dan jual-beli barang.</p>

            <div className="mt-6 space-y-4">
                <Field id="login-email" label="Email">
                <input
                    id="login-email"
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="nama@gmail.com"
                    autoComplete="email"
                    className={inputCls}
                />
                </Field>

                <Field
                id="login-password"
                label="Password"
                right={
                    <button
                    type="button"
                    onClick={() => showToast('Fitur lupa password tidak tersedia di mode demo.', 'info')}
                    className="text-xs font-semibold text-primary hover:underline"
                    >
                    Lupa password?
                    </button>
                }
                >
                <PasswordInput
                    id="login-password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                />
                </Field>
            </div>

            {error && (
                <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
                {error}
                <span className="mt-0.5 block text-xs text-red-600/80">
                    Atau pakai tombol “Masuk sebagai Akun Demo” di bawah.
                </span>
                </p>
            )}

            <button type="submit" className="btn-primary mt-6 w-full">
                Masuk
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                atau
                <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button
                type="button"
                onClick={handleDemo}
                className="btn-secondary w-full border-primary/30 bg-tint text-primary"
            >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Masuk sebagai Akun Demo
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
                Akun demo: {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
            </p>

            <p className="mt-4 text-center text-sm text-slate-500">
                Belum punya akun?{' '}
                <button
                type="button"
                onClick={() => switchTab('register')}
                className="font-semibold text-primary hover:underline"
                >
                Daftar di sini
                </button>
            </p>
            </form>
        ) : (
            <form
            key="register"
            role="tabpanel"
            id="panel-register"
            aria-labelledby="tab-register"
            onSubmit={handleRegister}
            className={`mt-3 ${formAnim}`}
            noValidate
            >
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Buat akun baru</h2>
            <p className="mt-1 text-sm text-slate-500">Lengkapi data diri untuk mulai pakai MOVEMATE.</p>

            <div className="mt-6 space-y-4">
                <Field id="reg-name" label="Nama Lengkap">
                <input
                    id="reg-name"
                    type="text"
                    value={regForm.name}
                    onChange={setReg('name')}
                    placeholder="Nama sesuai KTP"
                    autoComplete="name"
                    className={inputCls}
                />
                </Field>
                <Field id="reg-email" label="Email">
                <input
                    id="reg-email"
                    type="email"
                    value={regForm.email}
                    onChange={setReg('email')}
                    placeholder="nama@gmail.com"
                    autoComplete="email"
                    className={inputCls}
                />
                </Field>
                <Field id="reg-phone" label="No. HP">
                <input
                    id="reg-phone"
                    type="tel"
                    inputMode="tel"
                    value={regForm.phone}
                    onChange={setReg('phone')}
                    placeholder="08xx xxxx xxxx"
                    autoComplete="tel"
                    className={inputCls}
                />
                </Field>
                <Field id="reg-password" label="Password">
                <PasswordInput
                    id="reg-password"
                    value={regForm.password}
                    onChange={setReg('password')}
                    placeholder="Minimal 8 karakter"
                    autoComplete="new-password"
                />
                </Field>
                <Field id="reg-address" label="Alamat">
                <input
                    id="reg-address"
                    type="text"
                    value={regForm.address}
                    onChange={setReg('address')}
                    placeholder="Alamat tempat tinggal saat ini"
                    autoComplete="street-address"
                    className={inputCls}
                />
                </Field>
            </div>

            {error && (
                <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
                {error}
                </p>
            )}

            <button type="submit" className="btn-primary mt-6 w-full">
                Daftar
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
                Data hanya tersimpan di peramban ini. Mendaftar akan menggantikan data demo; gunakan “Reset Data
                Demo” untuk mengembalikannya.
            </p>

            <p className="mt-4 text-center text-sm text-slate-500">
                Sudah punya akun?{' '}
                <button
                type="button"
                onClick={() => switchTab('signin')}
                className="font-semibold text-primary hover:underline"
                >
                Masuk
                </button>
            </p>
            </form>
        )}
        </div>
    </div>
    </main>
</div>
);
}