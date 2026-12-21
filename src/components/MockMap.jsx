import { useEffect, useState } from 'react';

// Titik-titik rute (koordinat ruang 1440x900). Dipakai juga oleh halaman Tracking (Tahap 3).
export const ROUTE_POINTS = [
[790, 650], // Kost Lama
[875, 650],
[875, 410],
[1165, 410],
[1165, 240], // Kost Baru
];
export const ROUTE_PATH = ROUTE_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');

const H_ROADS = [110, 410, 650];
const H_MINOR = [250, 530];
const V_ROADS = [100, 340, 600, 875, 1165, 1350];
const V_MINOR = [480, 1020];

const PRIMARY = '#1E6091';
const INK = '#0F172A';

function useIsDesktop() {
const query = '(min-width: 768px)';
const [isDesktop, setIsDesktop] = useState(
() => typeof window !== 'undefined' && window.matchMedia(query).matches
);
useEffect(() => {
const mq = window.matchMedia(query);
const onChange = (e) => setIsDesktop(e.matches);
setIsDesktop(mq.matches);
mq.addEventListener('change', onChange);
return () => mq.removeEventListener('change', onChange);
}, []);
return isDesktop;
}

function PinLabel({ x, y, text }) {
const w = text.length * 13 + 34;
return (
<g>
    <rect x={x - 26 - w} y={y - 17} width={w} height={34} rx={17} fill={INK} />
    <text
    x={x - 26 - w / 2}
    y={y}
    textAnchor="middle"
    dominantBaseline="central"
    fill="#fff"
    fontSize="18"
    fontWeight="600"
    fontFamily="Inter, system-ui, sans-serif"
    >
    {text}
    </text>
</g>
);
}

/**
 * Mock Map berbasis SVG (tanpa API eksternal).
 * Props:
 * - distanceKm, etaMinutes: tampilkan chip jarak & durasi (opsional)
 * - children: elemen SVG tambahan di atas rute (mis. ikon truk di Tahap 3)
 * - className: kelas kontainer (atur tinggi dari luar)
 */
export default function MockMap({ distanceKm = null, etaMinutes = null, children, className = '' }) {
const isDesktop = useIsDesktop();
const viewBox = isDesktop ? '0 0 1440 900' : '540 150 700 580';

const chipText =
distanceKm != null && etaMinutes != null
    ? `${distanceKm.toFixed(1).replace('.', ',')} km · ±${etaMinutes} menit`
    : null;
const chipW = chipText ? chipText.length * 10.5 + 40 : 0;

return (
<div className={`overflow-hidden bg-[#E8ECF5] ${className}`}>
    <svg
    viewBox={viewBox}
    preserveAspectRatio="xMidYMid slice"
    className="h-full w-full"
    role="img"
    aria-label="Peta simulasi rute pindahan dari Kost Lama ke Kost Baru"
    >
    <rect x="-100" y="-100" width="1700" height="1100" fill="#E8ECF5" />

    {/* Sungai / area air */}
    <rect x="-100" y="780" width="1700" height="200" fill="#C8DDF3" />
    {/* Taman */}
    <rect x="930" y="465" width="215" height="150" rx="8" fill="#D9EBDD" />
    <rect x="150" y="150" width="170" height="110" rx="8" fill="#D9EBDD" />

    {/* Jalan minor */}
    {H_MINOR.map((y) => (
        <rect key={`hm${y}`} x="-100" y={y - 5} width="1700" height="10" fill="#F4F6FB" />
    ))}
    {V_MINOR.map((x) => (
        <rect key={`vm${x}`} x={x - 5} y="-100" width="10" height="1000" fill="#F4F6FB" />
    ))}

    {/* Jalan utama */}
    {H_ROADS.map((y) => (
        <rect key={`h${y}`} x="-100" y={y - 9} width="1700" height="18" fill="#fff" />
    ))}
    {V_ROADS.map((x) => (
        <rect key={`v${x}`} x={x - 9} y="-100" width="18" height="1000" fill="#fff" />
    ))}

    {/* Rute */}
    <path d={ROUTE_PATH} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <path d={ROUTE_PATH} fill="none" stroke={PRIMARY} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />

    {/* Chip jarak & durasi */}
    {chipText && (
        <g>
        <rect x={1020 - chipW / 2} y={310} width={chipW} height={40} rx={20} fill="#fff" stroke="#D6E6F2" />
        <text
            x={1020}
            y={330}
            textAnchor="middle"
            dominantBaseline="central"
            fill={PRIMARY}
            fontSize="18"
            fontWeight="600"
            fontFamily="Inter, system-ui, sans-serif"
        >
            {chipText}
        </text>
        </g>
    )}

    {/* Pin Kost Lama (cincin kosong) */}
    <circle cx="790" cy="650" r="15" fill={PRIMARY} />
    <circle cx="790" cy="650" r="7" fill="#fff" />
    <PinLabel x={790} y={650} text="Kost Lama" />

    {/* Pin Kost Baru (terisi) */}
    <circle cx="1165" cy="240" r="17" fill="#fff" />
    <circle cx="1165" cy="240" r="12" fill={PRIMARY} />
    <PinLabel x={1165} y={240} text="Kost Baru" />

    {children}
    </svg>
</div>
);
}