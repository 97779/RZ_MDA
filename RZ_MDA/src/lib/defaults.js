export const DEFAULT_SETTINGS = {
  storeName: 'RZ',
  bannerTitle: 'Program gratis, tinggal ambil',
  bannerText: 'Web, aplikasi, desain, dan sheet buatan sendiri. Kalau terbantu, boleh traktir lewat donasi.',
  accent: '#d9480f',
  donationText: 'Semua gratis. Donasimu membantu program berikutnya dibuat.',
  donationUrl: '',
  donationQris: '',
  categories: [
    { id: 'web', name: 'Web', button: 'Coba demo' },
    { id: 'app', name: 'App', button: 'Unduh APK' },
    { id: 'desain', name: 'Desain', button: 'Unduh desain' },
    { id: 'sheet', name: 'Sheet', button: 'Salin sheet' }
  ]
}

const sample = (id, order, category, name, short) => ({
  id, order, category, name, short, published: true, link: '', cover: '',
  description: 'Ini data contoh. Ganti atau hapus lewat dashboard admin.',
  features: ['Fitur pertama', 'Fitur kedua', 'Fitur ketiga']
})

export const SAMPLE_PRODUCTS = [
  sample('contoh-web', 1, 'web', 'Contoh Web Kasir', 'Catat penjualan dari browser.'),
  sample('contoh-app', 2, 'app', 'Contoh App Catatan', 'Catatan ringan untuk HP Android.'),
  sample('contoh-desain', 3, 'desain', 'Contoh Template Poster', 'Poster acara siap diedit.'),
  sample('contoh-sheet', 4, 'sheet', 'Contoh Sheet Keuangan', 'Rekap pemasukan dan pengeluaran.')
]
