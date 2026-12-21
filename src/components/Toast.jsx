import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLES = {
success: {
icon: CheckCircle2,
wrap: 'border-emerald-200 bg-white',
iconColor: 'text-emerald-600',
bar: 'bg-emerald-500',
},
error: {
icon: AlertCircle,
wrap: 'border-red-200 bg-white',
iconColor: 'text-red-600',
bar: 'bg-red-500',
},
info: {
icon: Info,
wrap: 'border-primary-200 bg-white',
iconColor: 'text-primary',
bar: 'bg-primary',
},
};

export default function Toast() {
const { toasts, dismissToast } = useApp();

return (
<div
    className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex flex-col items-center gap-2 px-4 md:inset-x-auto md:right-6 md:top-20 md:items-end md:px-0"
    aria-live="polite"
    aria-atomic="false"
>
    {toasts.map((t) => {
    const style = STYLES[t.type] ?? STYLES.success;
    const Icon = style.icon;
    return (
        <div
        key={t.id}
        role="status"
        className={`pointer-events-auto relative flex w-full max-w-sm animate-toast-in items-start gap-3 overflow-hidden rounded-2xl border py-3 pl-5 pr-3 shadow-float ${style.wrap}`}
        >
        <span className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} aria-hidden="true" />
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
        <p className="flex-1 text-sm font-medium leading-snug text-slate-800">{t.message}</p>
        <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup notifikasi"
        >
            <X className="h-4 w-4" />
        </button>
        </div>
    );
    })}
</div>
);
}