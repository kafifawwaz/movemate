// ============================================================
// MOVEMATE — Mock data & konstanta (hardcode, tanpa backend)
// ============================================================

// ---------- Akun demo ----------
export const DEMO_ACCOUNT = {
email: 'rafi.aditya@gmail.com',
password: 'movemate123',
};

// ---------- Konstanta harga ----------
export const PRICING = {
  stairsFee: 50000, // biaya tambahan "Ada Tangga"
  marketplaceShippingFee: 35000, // ongkir marketplace (simulasi flat)
  marketplaceServiceFee: 5000, // biaya layanan marketplace
  sellCommissionRate: 0.1, // komisi MOVEMATE 10% untuk Sell My Stuff
};

// ---------- Tahapan tracking ----------
export const TRACKING_STEPS = [
{ key: 'accepted', label: 'Mover Diterima', headline: 'Mover telah menerima pesanan' },
{ key: 'heading', label: 'Menuju Lokasi', headline: 'Mover menuju lokasi jemput' },
{ key: 'moving', label: 'Sedang Angkut', headline: 'Barang sedang diangkut ke lokasi tujuan' },
{ key: 'done', label: 'Selesai', headline: 'Barang sudah tiba di lokasi tujuan' },
];

// Progres posisi truk di sepanjang rute (persen) per statusStep
export const TRACKING_PROGRESS = [10, 35, 75, 100];

// ---------- Metode pembayaran ----------
export const PAYMENT_METHODS = [
{
    id: 'qris',
    label: 'QRIS',
    transactionLabel: 'QRIS',
    description: 'Scan kode QR (simulasi)',
},
{
    id: 'va',
    label: 'Virtual Account',
    transactionLabel: 'Virtual Account BCA',
    description: 'Transfer ke nomor VA tiruan',
},
{
    id: 'wallet',
    label: 'Saldo MOVEMATE',
    transactionLabel: 'Saldo MOVEMATE',
    description: 'Potong langsung dari saldo dompet',
    },
];

    export const DEMO_VIRTUAL_ACCOUNT = '8808 1234 5678 9012';

// ---------- Kru mover (dipilih acak saat pesanan baru dibuat) ----------
export const MOVER_POOL = [
{
    driverName: 'Budi Santoso',
    helperName: 'Dimas Prakoso',
    plateNumber: 'AB 1234 XY',
    rating: 4.9,
    helperRating: 4.8,
},
{
    driverName: 'Bambang Santoso',
    helperName: 'Agus Triyono',
    plateNumber: 'AB 1284 XY',
    rating: 4.9,
    helperRating: 4.8,
},
{
    driverName: 'Slamet Riyadi',
    helperName: 'Yoga Pratama',
    plateNumber: 'AB 5521 KL',
    rating: 4.8,
    helperRating: 4.7,
},
];

// ---------- Helper umum ----------
export const formatRupiah = (value) => {
const n = Number(value) || 0;
const sign = n < 0 ? '-' : '';
return `${sign}Rp ${Math.abs(n).toLocaleString('id-ID')}`;
};

export const formatDateTime = (date = new Date()) => {
const pad = (n) => String(n).padStart(2, '0');
return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
date.getHours()
)}:${pad(date.getMinutes())}`;
};

// ---------- Initial mock schema (sesuai PRD) ----------
const initialData = {
user: {
    name: 'Rafi Aditya',
    email: 'rafi.aditya@gmail.com',
    password: 'movemate123',
    phone: '081234567890',
    balance: 350000,
    address: 'Jl. Kaliurang KM 5, Gang Pandega Marta No. 12, Sleman, D.I. Yogyakarta',
    memberSince: 'Sep 2026',
},

vehicles: [
    { id: 'v-pickup', name: 'Pick-up Bak', basePrice: 150000, capacity: 'Hingga 800 kg' },
    {
    id: 'v-van',
    name: 'Blind Van',
    basePrice: 200000,
    capacity: 'Hingga 1.200 kg (Aman dari Hujan)',
    },
    {
    id: 'v-engkel',
    name: 'Truk Engkel',
    basePrice: 350000,
    capacity: 'Hingga 2.500 kg (Muatan Besar)',
    },
],

supplies: [
    { id: 'sup-box', name: 'Kardus Pindahan (Tebal)', price: 12000 },
    { id: 'sup-bubble', name: 'Bubble Wrap (5 Meter)', price: 15000 },
    { id: 'sup-tape', name: 'Lakban Cokelat Fragile', price: 8000 },
],

activeOrder: {
    orderId: 'MOV-88412',
    pickup: 'Jl. Kaliurang KM 5, Sleman',
    destination: 'Apartemen Mataram City, Yogyakarta',
    date: '2026-12-20',
    time: '10:00 WIB',
    vehicleId: 'v-pickup',
    vehicle: 'Pick-up Bak',
    hasStairs: true,
    selectedSupplies: [
    { id: 'sup-box', quantity: 3 },
    { id: 'sup-bubble', quantity: 1 },
    ],
    // 150.000 (pick-up) + 50.000 (tangga) + 36.000 (3 box) + 15.000 (bubble wrap)
    totalCost: 251000,
    statusStep: 1,
    distanceKm: 8.2,
    etaMinutes: 24,
    trxId: 'TRX-2026-001',
    mover: {
    driverName: 'Bambang Santoso',
    helperName: 'Agus Triyono',
    plateNumber: 'AB 1284 XY',
    rating: 4.9,
    helperRating: 4.8,
    boxId: 'BOX-MM-042',
    },
},

orderHistory: [],

sellRequests: [
    {
    id: 'req-001',
    title: 'Meja Belajar Minimalis Kayu Jati Belanda',
    description: 'Meja belajar kayu jati belanda, pemakaian 1 tahun, tanpa cacat, lengkap dengan laci.',
    condition: 'Baik',
    proposedPrice: 250000,
    status: 'APPROVED',
    submittedAt: '2026-12-12',
    photos: [],
    notes: 'Barang disetujui tim kurasi. Silakan tentukan jadwal penjemputan armada.',
    },
    {
    id: 'req-002',
    title: 'Kipas Angin Berdiri Regency 16 Inch',
    description: 'Kipas angin berdiri 16 inci, tiga kecepatan, putar otomatis berfungsi normal.',
    condition: 'Seperti Baru',
    proposedPrice: 180000,
    status: 'PENDING',
    submittedAt: '2026-12-14',
    photos: [],
    notes: 'Sedang dalam antrean peninjauan oleh tim MOVEMATE.',
    },
    {
    id: 'req-003',
    title: 'Kasur Busa Lipat Single',
    description: 'Kasur busa lipat ukuran single, pemakaian 3 tahun.',
    condition: 'Layak Pakai',
    proposedPrice: 75000,
    status: 'REJECTED',
    submittedAt: '2026-12-10',
    photos: [],
    notes: 'Kondisi busa mengalami penyusutan signifikan dan terdapat sobekan pada kain penutup.',
    },
],

marketplaceItems: [
    {
    id: 'item-101',
    name: 'Rak Buku Kayu Susun 4',
    price: 120000,
    condition: 'Baik',
    image: '/images/shelf.jpg',
    location: 'Depok, Sleman',
    description: 'Kondisi baik, kayu solid, tinggi 150 cm. Sudah dicek oleh tim MOVEMATE.',
    status: 'AVAILABLE',
    },
    {
    id: 'item-102',
    name: 'Dispenser Galon Bawah Miyako',
    price: 320000,
    condition: 'Seperti Baru',
    image: '/images/dispenser.jpg',
    location: 'Jakarta Selatan',
    description: 'Dispenser galon bawah, fungsi panas dan dingin normal. Sudah dicek oleh tim MOVEMATE.',
    status: 'AVAILABLE',
    },
    {
    id: 'item-103',
    name: 'Kursi Kerja Ergonomis Putar',
    price: 275000,
    condition: 'Baik',
    image: '/images/chair.jpg',
    location: 'Bogor',
    description: 'Kursi kerja ergonomis dengan sandaran jaring dan roda putar halus. Sudah dicek oleh tim MOVEMATE.',
    status: 'AVAILABLE',
    },
    {
    id: 'item-104',
    name: 'Lampu Meja Belajar LED Adjustable',
    price: 45000,
    condition: 'Seperti Baru',
    image: '/images/lamp.jpg',
    location: 'Yogyakarta',
    description: 'Lampu meja LED dengan tiga tingkat kecerahan dan lengan fleksibel.',
    status: 'SOLD',
    },
],

transactions: [
{
    id: 'TRX-2026-001',
    date: '2026-12-14 14:30',
    title: 'Pemesanan Jasa Pindahan MOV-88412',
    amount: -251000,
    method: 'Virtual Account BCA',
    status: 'Lunas',
    },
    {
    id: 'TRX-2026-002',
    date: '2026-12-11 09:15',
    title: 'Penjualan Lemari Plastik 3 Susun',
    amount: 150000,
    method: 'Saldo MOVEMATE',
    status: 'Lunas',
    },
],
};

// Selalu kembalikan salinan dalam (deep clone) agar data awal tidak termutasi
export const getInitialData = () => JSON.parse(JSON.stringify(initialData));