import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listProducts } from '../lib/store.js'
import { Header, useSite } from '../lib/site.jsx'

export default function Home() {
  const { settings } = useSite()
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    listProducts().then(setProducts).catch(e => { console.error(e); setError('Gagal memuat produk. Coba muat ulang.') })
  }, [])

  const query = search.trim().toLowerCase()
  const shown = (products || []).filter(p =>
    (!category || p.category === category) && `${p.name} ${p.short}`.toLowerCase().includes(query))
  const catName = id => settings.categories.find(c => c.id === id)?.name || 'Lainnya'

  return (
    <>
      <Header />
      <main className="wrap">
        <section className="banner">
          <h1>{settings.bannerTitle}</h1>
          <p>{settings.bannerText}</p>
        </section>
        <div className="toolbar">
          <div className="tabs">
            {[{ id: '', name: 'Semua' }, ...settings.categories].map(c => (
              <button key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>
            ))}
          </div>
          <input type="search" placeholder="Cari program..." aria-label="Cari program" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        {!error && !products && <p className="muted">Memuat...</p>}
        {products && shown.length === 0 && <p className="muted">Belum ada program di sini.</p>}
        <div className="grid">
          {shown.map(p => (
            <Link key={p.id} to={`/produk/${p.id}`} className="card">
              <div className="cover">
                {p.cover ? <img src={p.cover} alt="" loading="lazy" /> : <span>{p.name.slice(0, 1)}</span>}
              </div>
              <div className="card-body">
                <small>{catName(p.category)}</small>
                <h3>{p.name}</h3>
                <p>{p.short}</p>
                <span className="tag">Gratis</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <footer className="wrap muted">© {new Date().getFullYear()} {settings.storeName}</footer>
    </>
  )
}
