import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
AlertCircle,
ChevronDown,
Eye,
EyeOff,
FlaskConical,
Home,
LogOut,
Navigation,
PackagePlus,
RotateCcw,
Store,
Truck,
UserCog,
Wallet,
X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../data/mockData';

const DESKTOP_LINKS = [
{ to: '/dashboard', label: 'Beranda', matchPaths: ['/dashboard'] },
{ to: '/move', label: 'Pesan Pindahan', matchPaths: ['/move', '/tracking'] },
{ to: '/marketplace', label: 'Marketplace', matchPaths: ['/marketplace'] },
{ to: '/sell', label: 'Jual Barang', matchPaths: ['/sell'] },
];

// Menu hamburger (HP): semua halaman
const PANEL_LINKS = [
{ to: '/dashboard', label: 'Beranda', icon: Home },
{ to: '/move', label: 'Pesan Pindahan', icon: Truck },
{ to: '/tracking', label: 'Lacak Pesanan', icon: Navigation, showDotIfOrder: true },
{ to: '/marketplace', label: 'Marketplace', icon: Store },
{ to: '/sell', label: 'Jual Barang', icon: PackagePlus },
];

// Bottom navigation (HP)
const MOBILE_LINKS = [
{ to: '/dashboard', label: 'Beranda', icon: Home },
{ to: '/move', label: 'Pindahan', icon: Truck },
{ to: '/tracking', label: 'Lacak', icon: Navigation, showDotIfOrder: true },
{ to: '/marketplace', label: 'Pasar', icon: Store },
{ to: '/sell', label: 'Jual', icon: PackagePlus },
];

const UNDERLINE_INSET = 16; // sama dengan padding horizontal link (px-4)

const fieldCls =
'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2';
const fieldOk = 'border-slate-200 focus:border-primary focus:ring-primary/20';
const fieldBad = 'border-red-400 focus:border-red-500 focus:ring-red-200';

function DemoBadge({ className = '' }) {
return (
<span
    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent-dark ring-1 ring-accent/30 ${className}`}
>
    <FlaskConical className="h-3 w-3" aria-hidden="true" />
    Mode Demo / Simulasi
</span>
);
}

/* Hitung berapa kali saldo berubah (tidak berkedip saat render pertama).
Nilainya dipakai sebagai `key` agar animasi highlight diputar ulang. */
function useBalancePulse(balance) {
const prev = useRef(balance);
const [pulse, setPulse] = useState(0);
useEffect(() => {
if (prev.current !== balance) {
    prev.current = balance;
    setPulse((n) => n + 1);
}
}, [balance]);
return pulse;
}

/* ============================================================
Field password dengan tombol tampil/sembunyi
============================================================ */
function PasswordField({ id, label, value, onChange, error, placeholder, autoComplete, hint }) {
const [show, setShow] = useState(false);
return (
<div>
    <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
    {label}
    </label>
    <div className="relative">
    <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        className={`${fieldCls} pr-11 ${error ? fieldBad : fieldOk}`}
    />
    <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        aria-label={show ? `Sembunyikan ${label}` : `Tampilkan ${label}`}
    >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
    </div>
    {error ? (
    <p className="mt-1 flex items-center gap-1 text-xs text-red-600" role="alert">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {error}
    </p>
    ) : (
    hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
    )}
</div>
);
}

/* ============================================================
Modal Edit Profil (dimount hanya saat terbuka → form selalu segar)
============================================================ */
function EditProfileModal({ onClose }) {
const { user, updateProfile } = useApp();
const [form, setForm] = useState({
name: user.name,
email: user.email,
oldPassword: '',
newPassword: '',
confirmPassword: '',
});
const [errors, setErrors] = useState({});

// Kunci scroll body + tutup dengan Escape
useEffect(() => {
const prevOverflow = document.body.style.overflow;
document.body.style.overflow = 'hidden';
const onKey = (e) => e.key === 'Escape' && onClose();
document.addEventListener('keydown', onKey);
return () => {
    document.body.style.overflow = prevOverflow;
    document.removeEventListener('keydown', onKey);
};
}, [onClose]);

const set = (key) => (e) => {
setForm((f) => ({ ...f, [key]: e.target.value }));
setErrors((er) => (er[key] || er.form ? { ...er, [key]: undefined, form: undefined } : er));
};

const handleSubmit = (e) => {
e.preventDefault();
const res = updateProfile(form);
if (res.ok) {
    onClose();
    return;
}
setErrors({ [res.field || 'form']: res.error });
};

return (
<div
    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 animate-fadeIn sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="edit-profile-title"
    onMouseDown={(e) => e.target === e.currentTarget && onClose()}
>
    <form
    onSubmit={handleSubmit}
    noValidate
    className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-float animate-slideUp sm:max-w-md sm:rounded-3xl sm:animate-popIn"
    >
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 pb-4 pt-5">
        <div>
        <h2 id="edit-profile-title" className="text-lg font-bold text-slate-900">
            Edit Profil
        </h2>
        <div className="mt-1">
            <DemoBadge />
        </div>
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

    <div className="space-y-4 px-6 py-5">
        <div>
        <label htmlFor="ep-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Nama Lengkap / Username
        </label>
        <input
            id="ep-name"
            type="text"
            value={form.name}
            onChange={set('name')}
            autoComplete="name"
            autoFocus
            aria-invalid={!!errors.name}
            className={`${fieldCls} ${errors.name ? fieldBad : fieldOk}`}
        />
        {errors.name && (
            <p className="mt-1 flex items-center gap-1 text-xs text-red-600" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.name}
            </p>
        )}
        </div>

        <div>
        <label htmlFor="ep-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Email
        </label>
        <input
            id="ep-email"
            type="email"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            aria-invalid={!!errors.email}
            className={`${fieldCls} ${errors.email ? fieldBad : fieldOk}`}
        />
        {errors.email && (
            <p className="mt-1 flex items-center gap-1 text-xs text-red-600" role="alert">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.email}
            </p>
        )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-canvas p-4">
        <p className="text-sm font-bold text-slate-900">Ubah Password</p>
        <p className="mb-3 text-xs text-slate-500">Opsional. Kosongkan semua kolom jika tidak ingin mengganti.</p>
        <div className="space-y-3">
            <PasswordField
            id="ep-old"
            label="Password Lama"
            value={form.oldPassword}
            onChange={set('oldPassword')}
            error={errors.oldPassword}
            placeholder="Masukkan password lama"
            autoComplete="current-password"
            />
            <PasswordField
            id="ep-new"
            label="Password Baru"
            value={form.newPassword}
            onChange={set('newPassword')}
            error={errors.newPassword}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            />
            <PasswordField
            id="ep-confirm"
            label="Konfirmasi Password Baru"
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
            error={errors.confirmPassword}
            placeholder="Ulangi password baru"
            autoComplete="new-password"
            />
        </div>
        </div>

        {errors.form && (
        <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {errors.form}
        </p>
        )}

        <p className="text-[11px] leading-relaxed text-slate-400">
        Perubahan hanya tersimpan di peramban ini. “Reset Data Demo” mengembalikan akun ke rafi.aditya@gmail.com /
        movemate123.
        </p>
    </div>

    <div className="grid grid-cols-2 gap-3 border-t border-slate-100 px-6 pb-6 pt-4">
        <button type="button" onClick={onClose} className="btn-secondary">
        Batal
        </button>
        <button type="submit" className="btn-primary">
        Simpan Perubahan
        </button>
    </div>
    </form>
</div>
);
}

/* ============================================================
NAVBAR
============================================================ */
export default function Navbar() {
const { isAuthenticated, user, balance, activeOrder, logout, resetDemo } = useApp();
const location = useLocation();
const navigate = useNavigate();

const [menuOpen, setMenuOpen] = useState(false); // dropdown avatar (desktop)
const [mobileOpen, setMobileOpen] = useState(false); // panel hamburger (HP)
const [profileOpen, setProfileOpen] = useState(false); // modal Edit Profil
const [scrolled, setScrolled] = useState(false);
const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
const [animateIndicator, setAnimateIndicator] = useState(false);

const menuRef = useRef(null);
const navRef = useRef(null);
const linkRefs = useRef({});
const pulse = useBalancePulse(balance);

// ---------- Tutup menu saat pindah halaman ----------
useEffect(() => {
setMenuOpen(false);
setMobileOpen(false);
}, [location.pathname]);

// ---------- Efek sticky: ubah gaya saat di-scroll ----------
useEffect(() => {
const onScroll = () => setScrolled(window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
return () => window.removeEventListener('scroll', onScroll);
}, []);

// ---------- Garis bawah biru: ukur menu aktif ----------
const measureIndicator = useCallback(() => {
const active = DESKTOP_LINKS.find((l) => l.matchPaths.includes(location.pathname));
const el = active ? linkRefs.current[active.to] : null;
if (!el || el.offsetWidth === 0) {
    setIndicator((p) => (p.visible ? { ...p, visible: false } : p));
    return;
}
const left = el.offsetLeft + UNDERLINE_INSET;
const width = Math.max(0, el.offsetWidth - UNDERLINE_INSET * 2);
setIndicator((p) => (p.visible && p.left === left && p.width === width ? p : { left, width, visible: true }));
}, [location.pathname]);

useEffect(() => {
if (!isAuthenticated) return undefined;
measureIndicator();

window.addEventListener('resize', measureIndicator);
let observer;
if (typeof ResizeObserver !== 'undefined' && navRef.current) {
    observer = new ResizeObserver(measureIndicator);
    observer.observe(navRef.current);
}
// Lebar teks bisa berubah setelah font Inter selesai dimuat
document.fonts?.ready?.then(measureIndicator);

return () => {
    window.removeEventListener('resize', measureIndicator);
    observer?.disconnect();
};
}, [isAuthenticated, measureIndicator]);

// Aktifkan transisi setelah posisi awal terpasang (agar tidak meluncur dari kiri saat pertama dimuat)
useEffect(() => {
if (indicator.visible && !animateIndicator) {
    const t = window.setTimeout(() => setAnimateIndicator(true), 60);
    return () => window.clearTimeout(t);
}
return undefined;
}, [indicator.visible, animateIndicator]);

// ---------- Dropdown avatar: tutup saat klik di luar / Escape ----------
useEffect(() => {
if (!menuOpen) return undefined;
const onClick = (e) => {
    if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
};
const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
document.addEventListener('mousedown', onClick);
document.addEventListener('keydown', onKey);
return () => {
    document.removeEventListener('mousedown', onClick);
    document.removeEventListener('keydown', onKey);
};
}, [menuOpen]);

// ---------- Panel hamburger: kunci scroll, Escape, tutup saat layar melebar ----------
useEffect(() => {
if (!mobileOpen) return undefined;
const prevOverflow = document.body.style.overflow;
document.body.style.overflow = 'hidden';
const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
const onResize = () => window.innerWidth >= 768 && setMobileOpen(false);
document.addEventListener('keydown', onKey);
window.addEventListener('resize', onResize);
return () => {
    document.body.style.overflow = prevOverflow;
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
};
}, [mobileOpen]);

// Navbar tidak tampil saat belum login
if (!isAuthenticated) return null;

const initial = user.name?.charAt(0).toUpperCase() ?? 'U';

const openProfile = () => {
setMenuOpen(false);
setMobileOpen(false);
setProfileOpen(true);
};

const handleLogout = () => {
setMenuOpen(false);
setMobileOpen(false);
logout();
navigate('/auth');
};

const handleReset = () => {
setMenuOpen(false);
setMobileOpen(false);
resetDemo();
navigate('/dashboard');
};

const balanceBadgeCls = `flex items-center gap-1.5 rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-tint-dark sm:text-sm ${
pulse > 0 ? 'animate-highlightPulse' : ''
}`;

return (
<>
    {/* ================= TOP BAR ================= */}
    <header
    className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
        ? 'border-transparent bg-white/80 shadow-md backdrop-blur-md'
        : 'border-slate-200 bg-white shadow-none backdrop-blur-none'
    }`}
    >
    <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:px-8">
        {/* Logo + badge demo */}
        <div className="flex min-w-0 items-center gap-3">
        <Link to="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-white">
            M
            </span>
            <span className="text-lg font-extrabold tracking-tight text-primary">MOVEMATE</span>
        </Link>
        <DemoBadge className="hidden lg:inline-flex" />
        </div>

        {/* Navigasi desktop + garis bawah meluncur */}
        <nav
        ref={navRef}
        className="relative hidden h-full items-stretch gap-1 md:flex"
        aria-label="Navigasi utama"
        >
        {DESKTOP_LINKS.map((link) => {
            const active = link.matchPaths.includes(location.pathname);
            return (
            <Link
                key={link.to}
                to={link.to}
                ref={(el) => {
                linkRefs.current[link.to] = el;
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center px-4 text-sm font-medium transition-colors duration-200 ${
                active ? 'text-primary' : 'text-slate-600 hover:text-primary'
                }`}
            >
                {link.label}
            </Link>
            );
        })}

        <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 h-[3px] rounded-full bg-primary ${
            animateIndicator ? 'transition-all duration-300 ease-out' : ''
            } ${indicator.visible ? 'opacity-100' : 'opacity-0'}`}
            style={{
            left: indicator.left,
            width: indicator.width,
            boxShadow: '0 0 10px 1px rgba(30, 96, 145, 0.55)',
            }}
        />
        </nav>

        {/* Saldo + profil + hamburger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link key={pulse} to="/marketplace" className={balanceBadgeCls} title="Saldo MOVEMATE">
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>Saldo {formatRupiah(balance)}</span>
        </Link>

        {/* Dropdown avatar (desktop) */}
        <div className="relative hidden md:block" ref={menuRef}>
            <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-100"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {initial}
            </span>
            <span className="hidden max-w-[140px] truncate text-sm font-semibold text-slate-900 lg:block">
                {user.name}
            </span>
            <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
            />
            </button>

            <div
            role="menu"
            aria-hidden={!menuOpen}
            className={`absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-float transition-all duration-200 ease-out ${
                menuOpen
                ? 'visible translate-y-0 scale-100 opacity-100'
                : 'invisible -translate-y-1 scale-95 opacity-0'
            }`}
            >
            <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <button
                type="button"
                role="menuitem"
                tabIndex={menuOpen ? 0 : -1}
                onClick={openProfile}
                className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
            >
                <UserCog className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Edit Profil
            </button>
            <button
                type="button"
                role="menuitem"
                tabIndex={menuOpen ? 0 : -1}
                onClick={handleReset}
                className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
            >
                <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Reset Data Demo
            </button>
            <button
                type="button"
                role="menuitem"
                tabIndex={menuOpen ? 0 : -1}
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-3 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
            >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar
            </button>
            </div>
        </div>

        {/* Tombol hamburger (HP): 3 garis → X */}
        <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-slate-100 active:bg-slate-200 md:hidden"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
        >
            <span
            className={`absolute h-0.5 w-5 rounded-full bg-slate-800 transition-all duration-300 ease-out ${
                mobileOpen ? 'translate-y-0 rotate-45' : '-translate-y-1.5'
            }`}
            />
            <span
            className={`absolute h-0.5 w-5 rounded-full bg-slate-800 transition-all duration-300 ease-out ${
                mobileOpen ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
            }`}
            />
            <span
            className={`absolute h-0.5 w-5 rounded-full bg-slate-800 transition-all duration-300 ease-out ${
                mobileOpen ? 'translate-y-0 -rotate-45' : 'translate-y-1.5'
            }`}
            />
        </button>
        </div>
    </div>
    </header>

    {/* ================= PANEL HAMBURGER (di luar <header> agar `fixed` tidak terkurung backdrop-filter) ================= */}
    <div
    className={`fixed inset-x-0 bottom-0 top-16 z-30 bg-slate-900/40 transition-all duration-300 md:hidden ${
        mobileOpen ? 'visible opacity-100' : 'invisible opacity-0'
    }`}
    onClick={() => setMobileOpen(false)}
    aria-hidden="true"
    />
    <div
    id="mobile-menu"
    aria-hidden={!mobileOpen}
    className={`fixed inset-x-0 top-16 z-30 max-h-[calc(100dvh-8.5rem)] overflow-y-auto rounded-b-3xl border-b border-slate-200 bg-white shadow-float transition-all duration-300 ease-out md:hidden ${
        mobileOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
    }`}
    >
    <div className="flex items-center gap-3 px-5 pb-3 pt-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-white">
        {initial}
        </span>
        <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
        <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>
    </div>

    <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
        <span
        key={pulse}
        className={`inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-primary ${
            pulse > 0 ? 'animate-highlightPulse' : ''
        }`}
        >
        <Wallet className="h-4 w-4" aria-hidden="true" />
        Saldo {formatRupiah(balance)}
        </span>
        <DemoBadge />
    </div>

    <ul className="border-t border-slate-100 px-3 py-2">
        {PANEL_LINKS.map(({ to, label, icon: Icon, showDotIfOrder }) => {
        const active = location.pathname === to;
        return (
            <li key={to}>
            <Link
                to={to}
                tabIndex={mobileOpen ? 0 : -1}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                active ? 'bg-tint text-primary' : 'text-slate-700 active:bg-slate-100'
                }`}
            >
                <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {showDotIfOrder && activeOrder && (
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-white" />
                )}
                </span>
                {label}
            </Link>
            </li>
        );
        })}
    </ul>

    <div className="space-y-1 border-t border-slate-100 px-3 py-2 pb-3">
        <button
        type="button"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={openProfile}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-700 transition-colors active:bg-slate-100"
        >
        <UserCog className="h-5 w-5 text-slate-500" aria-hidden="true" />
        Edit Profil
        </button>
        <button
        type="button"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={handleReset}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-700 transition-colors active:bg-slate-100"
        >
        <RotateCcw className="h-5 w-5 text-slate-500" aria-hidden="true" />
        Reset Data Demo
        </button>
        <button
        type="button"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 transition-colors active:bg-red-50"
        >
        <LogOut className="h-5 w-5" aria-hidden="true" />
        Keluar
        </button>
    </div>
    </div>

    {/* ================= BOTTOM NAV (HP) ================= */}
    <nav
    className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    aria-label="Navigasi bawah"
    >
    <ul className="grid grid-cols-5">
        {MOBILE_LINKS.map(({ to, label, icon: Icon, showDotIfOrder }) => {
        const active = location.pathname === to;
        return (
            <li key={to}>
            <Link
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                active ? 'text-primary' : 'text-slate-500'
                }`}
            >
                <span
                className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                    active ? 'bg-tint' : ''
                }`}
                >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {showDotIfOrder && activeOrder && (
                    <span className="absolute right-2.5 top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-white" />
                )}
                </span>
                {label}
            </Link>
            </li>
        );
        })}
    </ul>
    </nav>

    {/* ================= MODAL EDIT PROFIL ================= */}
    {profileOpen && <EditProfileModal onClose={() => setProfileOpen(false)} />}
</>
);
}