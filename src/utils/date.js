const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n) => String(n).padStart(2, '0');

// Format YYYY-MM-DD memakai zona waktu lokal (bukan UTC)
export const toISODate = (date = new Date()) =>
`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => toISODate(new Date());

export const tomorrowISO = () => {
const d = new Date();
d.setDate(d.getDate() + 1);
return toISODate(d);
};

// "2026-12-20" -> "Min, 20 Des 2026"
export const formatDateShort = (iso) => {
const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
if (!m) return iso || '-';
const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};