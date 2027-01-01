import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { SiteProvider } from './lib/site.jsx'
import Home from './pages/Home.jsx'
import Product from './pages/Product.jsx'
import Admin from './pages/Admin.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SiteProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/produk/:id" element={<Product />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<main className="wrap"><p>Halaman tidak ditemukan. <Link to="/">Kembali ke toko</Link></p></main>} />
      </Routes>
    </SiteProvider>
  </BrowserRouter>
)
