import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct } from '../lib/store.js'
import { Header, useSite } from '../lib/site.jsx'
import { safeUrl } from '../lib/utils.js'

export default function Product() {
  const { id } = useParams()
  const { settings } = useSite()
  const [product, setProduct] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    getProduct(id).then(setProduct).catch(e => { console.error(e); setError('Gagal memuat produk.') })
  }, [id])

  const category = settings.categories.find(c => c.id === product?.category)
  const link = safeUrl(product?.link || '')
  const images = product ? [product.cover, ...product.shots].filter(Boolean) : []

  return (
    <>
      <Header />
      <main className="wrap detail">
        <Link to="/">← Kembali ke toko</Link>
        {error && <p className="error">{error}</p>}
        {!error && product === undefined && <p className="muted">Memuat...</p>}
        {product === null && <p>Program tidak ditemukan.</p>}
        {product && (
          <>
            <small>{category?.name || 'Lainnya'}</small>
            <h1>{product.name}</h1>
            <p className="lead">{product.short}</p>
            <div className="actions">
              <span className="tag">Gratis</span>
              {link
                ? <a className="btn" href={link} target="_blank" rel="noreferrer">{category?.button || 'Buka'}</a>
                : <button className="btn" disabled>Link belum tersedia</button>}
            </div>
            {images.map((src, i) => <img key={i} className="shot" src={src} alt={`Tampilan ${product.name} ${i + 1}`} />)}
            <p className="pre">{product.description}</p>
            {product.features?.length > 0 && (
              <>
                <h2>Fitur</h2>
                <ul>{product.features.map((f, i) => <li key={i}>{f}</li>)}</ul>
              </>
            )}
          </>
        )}
      </main>
    </>
  )
}
