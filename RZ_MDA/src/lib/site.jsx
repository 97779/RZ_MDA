import { createContext, useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSettings, isDemo } from './store.js'
import { safeUrl } from './utils.js'
import { DEFAULT_SETTINGS } from './defaults.js'

const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  useEffect(() => { getSettings().then(setSettings).catch(console.error) }, [])
  useEffect(() => {
    document.title = settings.storeName
    document.documentElement.style.setProperty('--accent', settings.accent)
  }, [settings])
  return <SiteContext.Provider value={{ settings, setSettings }}>{children}</SiteContext.Provider>
}

export function Header() {
  const { settings } = useSite()
  const [open, setOpen] = useState(false)
  const url = safeUrl(settings.donationUrl)
  return (
    <>
      <div className="awning" aria-hidden="true" />
      {isDemo && <p className="demo">Mode demo: data contoh, perubahan hanya tersimpan di browser ini.</p>}
      <header className="wrap top">
        <Link to="/" className="logo">{settings.storeName}</Link>
        <button className="btn ghost" onClick={() => setOpen(true)}>♥ Donasi</button>
      </header>
      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Donasi" onClick={e => e.stopPropagation()}>
            <h2>Dukung {settings.storeName}</h2>
            <p>{settings.donationText}</p>
            {settings.donationQris && <img src={settings.donationQris} alt="Kode QRIS donasi" />}
            {url && <a className="btn" href={url} target="_blank" rel="noreferrer">Buka halaman donasi</a>}
            {!url && !settings.donationQris && <p className="muted">Donasi belum disiapkan.</p>}
            <button className="btn ghost" onClick={() => setOpen(false)}>Tutup</button>
          </div>
        </div>
      )}
    </>
  )
}
