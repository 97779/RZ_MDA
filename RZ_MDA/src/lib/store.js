// Satu pintu ke data. Tanpa konfigurasi Firebase, aplikasi berjalan dalam mode demo
// (data hanya tersimpan di browser ini).
import { DEFAULT_SETTINGS, SAMPLE_PRODUCTS } from './defaults.js'

const env = import.meta.env
export const isDemo = !env.VITE_FIREBASE_API_KEY

let fbPromise
function fb() {
  fbPromise ??= (async () => {
    const [{ initializeApp }, auth, fs] = await Promise.all([
      import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite')
    ])
    const app = initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID
    })
    return { auth, fs, a: auth.getAuth(app), db: fs.getFirestore(app) }
  })()
  return fbPromise
}

const KEY = 'rz-demo'
let memory
function demo() {
  if (!memory) {
    try { memory = JSON.parse(localStorage.getItem(KEY)) } catch { /* abaikan */ }
    memory ||= { settings: DEFAULT_SETTINGS, products: SAMPLE_PRODUCTS, shots: {} }
  }
  return memory
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)) }
  catch { throw new Error('Penyimpanan browser penuh. Perubahan hanya bertahan sampai halaman ditutup.') }
}
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name)

export async function getSettings() {
  if (isDemo) return { ...DEFAULT_SETTINGS, ...demo().settings }
  const { fs, db } = await fb()
  const snap = await fs.getDoc(fs.doc(db, 'settings', 'site'))
  return { ...DEFAULT_SETTINGS, ...(snap.data() || {}) }
}

export async function saveSettings(settings) {
  if (isDemo) { demo().settings = settings; return persist() }
  const { fs, db } = await fb()
  await fs.setDoc(fs.doc(db, 'settings', 'site'), settings)
}

export async function listProducts({ all = false } = {}) {
  if (isDemo) return demo().products.filter(p => all || p.published).sort(byOrder)
  const { fs, db } = await fb()
  const col = fs.collection(db, 'products')
  const snap = await fs.getDocs(all ? col : fs.query(col, fs.where('published', '==', true)))
  return snap.docs.map(d => ({ ...d.data(), id: d.id })).sort(byOrder)
}

export async function getProduct(id) {
  if (isDemo) {
    const p = demo().products.find(x => x.id === id && x.published)
    return p ? { ...p, shots: demo().shots[id] || [] } : null
  }
  const { fs, db } = await fb()
  try {
    const snap = await fs.getDoc(fs.doc(db, 'products', id))
    if (!snap.exists() || !snap.data().published) return null
    const shots = await fs.getDoc(fs.doc(db, 'shots', id))
    return { ...snap.data(), id, shots: shots.data()?.images || [] }
  } catch (e) {
    if (e.code === 'permission-denied') return null
    throw e
  }
}

export async function getShots(id) {
  if (isDemo) return demo().shots[id] || []
  const { fs, db } = await fb()
  return (await fs.getDoc(fs.doc(db, 'shots', id))).data()?.images || []
}

export async function saveProduct({ id, shots, ...data }) {
  const productId = id || crypto.randomUUID()
  if (isDemo) {
    const d = demo()
    d.products = [...d.products.filter(p => p.id !== productId), { ...data, id: productId }]
    d.shots = { ...d.shots, [productId]: shots }
    return persist()
  }
  const { fs, db } = await fb()
  const batch = fs.writeBatch(db)
  batch.set(fs.doc(db, 'products', productId), data)
  batch.set(fs.doc(db, 'shots', productId), { images: shots })
  await batch.commit()
}

export async function deleteProduct(id) {
  if (isDemo) {
    demo().products = demo().products.filter(p => p.id !== id)
    delete demo().shots[id]
    return persist()
  }
  const { fs, db } = await fb()
  const batch = fs.writeBatch(db)
  batch.delete(fs.doc(db, 'products', id))
  batch.delete(fs.doc(db, 'shots', id))
  await batch.commit()
}

export async function watchAdmin(callback) {
  if (isDemo) { callback({ user: { email: 'demo' }, admin: true }); return () => {} }
  const { auth, a, fs, db } = await fb()
  return auth.onAuthStateChanged(a, async user => {
    if (!user) return callback({ user: null, admin: false })
    let admin = false
    try { admin = (await fs.getDoc(fs.doc(db, 'admins', user.uid))).exists() } catch { /* bukan admin */ }
    callback({ user: { email: user.email, uid: user.uid }, admin })
  })
}

export async function login(email, password) {
  const { auth, a } = await fb()
  await auth.signInWithEmailAndPassword(a, email, password)
}

export async function logout() {
  const { auth, a } = await fb()
  await auth.signOut(a)
}
