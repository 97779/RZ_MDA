import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as store from '../lib/store.js'
import { useSite } from '../lib/site.jsx'
import { safeUrl, shrinkImage } from '../lib/utils.js'

const MAX_SHOTS = 3

function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  async function run(task, success) {
    setBusy(true); setMessage(null)
    try { await task(); if (success) setMessage({ ok: true, text: success }) }
    catch (e) { console.error(e); setMessage({ ok: false, text: e.message || 'Gagal.' }) }
    finally { setBusy(false) }
  }
  const note = message && <p role="status" className={message.ok ? 'success' : 'error'}>{message.text}</p>
  return { busy, run, note }
}

export default function Admin() {
  const [session, setSession] = useState(null)
  const [tab, setTab] = useState('produk')

  useEffect(() => {
    let stop, cancelled = false
    store.watchAdmin(setSession).then(fn => { if (cancelled) fn(); else stop = fn })
    return () => { cancelled = true; stop?.() }
  }, [])

  if (!session) return <main className="wrap"><p className="muted">Memuat...</p></main>
  if (!session.user) return <Login />
  if (!session.admin) return (
    <main className="wrap narrow">
      <h1>Bukan admin</h1>
      <p>Akun {session.user.email} belum terdaftar sebagai admin. UID: <code>{session.user.uid}</code></p>
      <button className="btn" onClick={store.logout}>Keluar</button>
    </main>
  )

  return (
    <main className="wrap">
      <div className="top">
        <strong className="logo">Admin</strong>
        <div className="actions">
          <Link to="/">Lihat toko</Link>
          {!store.isDemo && <button className="btn ghost" onClick={store.logout}>Keluar</button>}
        </div>
      </div>
      {store.isDemo && <p className="demo">Mode demo: belum tersambung Firebase, jadi tanpa login. Perubahan hanya ada di browser ini.</p>}
      <div className="tabs">
        {[['produk', 'Produk'], ['kategori', 'Kategori'], ['tampilan', 'Tampilan'], ['donasi', 'Donasi']].map(([id, name]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>
        ))}
      </div>
      {tab === 'produk' ? <Products /> : <Settings key={tab} tab={tab} />}
    </main>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { busy, run, note } = useAction()
  return (
    <main className="wrap narrow">
      <h1>Masuk admin</h1>
      <form onSubmit={e => {
        e.preventDefault()
        run(() => store.login(email, password).catch(() => { throw new Error('Email atau password salah, atau koneksi bermasalah.') }))
      }}>
        <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button className="btn" disabled={busy}>Masuk</button>
        {note}
      </form>
    </main>
  )
}

function Products() {
  const { settings } = useSite()
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null)
  const { busy, run, note } = useAction()

  const load = async () => setProducts(await store.listProducts({ all: true }))
  useEffect(() => { run(load) }, [])

  const edit = p => run(async () => setEditing({ ...p, shots: await store.getShots(p.id) }))
  const add = () => setEditing({
    name: '', category: settings.categories[0]?.id || '', short: '', description: '', features: [],
    link: '', cover: '', shots: [], published: true, order: products.length + 1
  })
  const remove = p => {
    if (confirm(`Hapus "${p.name}"? Tindakan ini tidak bisa dibatalkan.`))
      run(async () => { await store.deleteProduct(p.id); await load() }, 'Produk dihapus.')
  }

  if (editing) return (
    <ProductForm initial={editing} onClose={() => setEditing(null)}
      onSaved={() => { setEditing(null); run(load, 'Produk disimpan.') }} />
  )
  return (
    <>
      <button className="btn" onClick={add}>+ Tambah produk</button>
      {note}
      <ul className="rows">
        {products.map(p => (
          <li key={p.id}>
            <div>
              <strong>{p.name}</strong>
              <small>{settings.categories.find(c => c.id === p.category)?.name || 'Tanpa kategori'} · {p.published ? 'Tampil' : 'Disembunyikan'}</small>
            </div>
            <div className="actions">
              <button className="btn ghost" disabled={busy} onClick={() => edit(p)}>Ubah</button>
              <button className="btn ghost danger" disabled={busy} onClick={() => remove(p)}>Hapus</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function ProductForm({ initial, onClose, onSaved }) {
  const { settings } = useSite()
  const [p, setP] = useState(initial)
  const [features, setFeatures] = useState((initial.features || []).join('\n'))
  const { busy, run, note } = useAction()
  const set = (key, value) => setP(old => ({ ...old, [key]: value }))

  const pickCover = e => {
    const file = e.target.files[0]
    e.target.value = ''
    if (file) run(async () => set('cover', await shrinkImage(file, 800, 150000)))
  }
  const pickShots = e => {
    const files = [...e.target.files].slice(0, MAX_SHOTS - p.shots.length)
    e.target.value = ''
    run(async () => {
      const added = await Promise.all(files.map(f => shrinkImage(f, 1280, 250000)))
      setP(old => ({ ...old, shots: [...old.shots, ...added].slice(0, MAX_SHOTS) }))
    })
  }
  const submit = e => {
    e.preventDefault()
    run(async () => {
      const link = p.link.trim() ? safeUrl(p.link) : ''
      if (p.link.trim() && !link) throw new Error('Link harus diawali https:// atau http://')
      await store.saveProduct({
        ...p, link, name: p.name.trim(), order: Number(p.order) || 0,
        features: features.split('\n').map(s => s.trim()).filter(Boolean)
      })
      onSaved()
    })
  }

  return (
    <form onSubmit={submit}>
      <label>Nama program<input required maxLength={80} value={p.name} onChange={e => set('name', e.target.value)} /></label>
      <label>Kategori
        <select value={p.category} onChange={e => set('category', e.target.value)}>
          {settings.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>Penjelasan singkat<input maxLength={140} value={p.short} onChange={e => set('short', e.target.value)} /></label>
      <label>Deskripsi lengkap<textarea rows={5} maxLength={5000} value={p.description} onChange={e => set('description', e.target.value)} /></label>
      <label>Fitur (satu per baris)<textarea rows={4} value={features} onChange={e => setFeatures(e.target.value)} /></label>
      <label>Link demo / unduhan<input placeholder="https://..." value={p.link} onChange={e => set('link', e.target.value)} /></label>
      <label>Gambar sampul<input type="file" accept="image/*" onChange={pickCover} /></label>
      {p.cover && <Thumb src={p.cover} onRemove={() => set('cover', '')} />}
      <label>Screenshot (maksimal {MAX_SHOTS})<input type="file" accept="image/*" multiple disabled={p.shots.length >= MAX_SHOTS} onChange={pickShots} /></label>
      <div className="thumbs">
        {p.shots.map((src, i) => <Thumb key={i} src={src} onRemove={() => set('shots', p.shots.filter((_, j) => j !== i))} />)}
      </div>
      <label>Urutan tampil (kecil = di depan)<input type="number" value={p.order} onChange={e => set('order', e.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={p.published} onChange={e => set('published', e.target.checked)} />Tampilkan di toko</label>
      {note}
      <div className="actions">
        <button className="btn" disabled={busy}>{busy ? 'Memproses...' : 'Simpan'}</button>
        <button type="button" className="btn ghost" onClick={onClose}>Batal</button>
      </div>
    </form>
  )
}

function Thumb({ src, onRemove }) {
  return (
    <figure className="thumb">
      <img src={src} alt="" />
      <button type="button" onClick={onRemove}>Buang</button>
    </figure>
  )
}

function Settings({ tab }) {
  const { settings, setSettings } = useSite()
  const [draft, setDraft] = useState(settings)
  const { busy, run, note } = useAction()
  useEffect(() => { run(async () => setDraft(await store.getSettings())) }, [])
  const set = (key, value) => setDraft(old => ({ ...old, [key]: value }))
  const setCategory = (i, key, value) => set('categories', draft.categories.map((c, j) => j === i ? { ...c, [key]: value } : c))
  const field = (key, label, props = {}) => (
    <label>{label}<input value={draft[key]} onChange={e => set(key, e.target.value)} {...props} /></label>
  )

  const submit = e => {
    e.preventDefault()
    run(async () => {
      const donationUrl = draft.donationUrl.trim() ? safeUrl(draft.donationUrl) : ''
      if (draft.donationUrl.trim() && !donationUrl) throw new Error('Link donasi harus diawali https://')
      const next = { ...draft, donationUrl }
      await store.saveSettings(next)
      setSettings(next)
    }, 'Perubahan disimpan.')
  }

  return (
    <form onSubmit={submit}>
      {tab === 'tampilan' && (
        <>
          {field('storeName', 'Nama toko', { required: true, maxLength: 30 })}
          {field('bannerTitle', 'Judul banner', { maxLength: 80 })}
          {field('bannerText', 'Teks banner', { maxLength: 200 })}
          {field('accent', 'Warna utama', { type: 'color' })}
        </>
      )}
      {tab === 'kategori' && (
        <>
          {draft.categories.map((c, i) => (
            <fieldset key={c.id}>
              <label>Nama<input required value={c.name} onChange={e => setCategory(i, 'name', e.target.value)} /></label>
              <label>Tulisan tombol<input required value={c.button} onChange={e => setCategory(i, 'button', e.target.value)} /></label>
              <button type="button" className="btn ghost danger" onClick={() => set('categories', draft.categories.filter((_, j) => j !== i))}>Hapus</button>
            </fieldset>
          ))}
          <button type="button" className="btn ghost" onClick={() => set('categories', [...draft.categories, { id: crypto.randomUUID(), name: '', button: 'Buka' }])}>+ Tambah kategori</button>
        </>
      )}
      {tab === 'donasi' && (
        <>
          {field('donationText', 'Ajakan donasi', { maxLength: 200 })}
          {field('donationUrl', 'Link Saweria / Trakteer', { placeholder: 'https://...' })}
          <label>Gambar QRIS<input type="file" accept="image/*" onChange={e => {
            const file = e.target.files[0]
            e.target.value = ''
            if (file) run(async () => set('donationQris', await shrinkImage(file, 900, 250000)))
          }} /></label>
          {draft.donationQris && <Thumb src={draft.donationQris} onRemove={() => set('donationQris', '')} />}
        </>
      )}
      {note}
      <button className="btn" disabled={busy}>Simpan</button>
    </form>
  )
}
