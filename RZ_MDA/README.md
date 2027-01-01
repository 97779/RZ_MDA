# RZ — toko program

Katalog program gratis (web, app, desain, sheet) dengan donasi dan dashboard admin di `/admin`.

## Jalankan di komputer
```bash
npx npm@11 ci --ignore-scripts
npm run dev
```
Tanpa file `.env`, web berjalan dalam **mode demo** (data contoh, tersimpan di browser).

## Sambungkan Firebase (paket Spark, gratis)
1. Buka https://console.firebase.google.com, buat proyek baru.
2. **Authentication** → Sign-in method → aktifkan **Email/Password**.
3. Authentication → Users → **Add user** (email dan password admin). Salin **User UID**.
4. **Firestore Database** → Create database (mode production).
5. Tab **Rules**: tempel isi `firestore.rules`, lalu **Publish**.
6. Tab **Data**: buat koleksi `admins`, ID dokumen = UID tadi, isi satu field, misalnya `role` = `admin`.
7. Project settings → Your apps → tambah **Web app**. Catat `apiKey`, `authDomain`, `projectId`, `appId`.
8. Authentication → Settings → User actions: matikan **Enable create (sign-up)**.

## Online di Vercel
1. Import repo ini di https://vercel.com.
2. Isi Environment Variables sesuai `.env.example`.
3. Deploy. Setelah itu buka `alamatmu.vercel.app/admin`.

## Catatan
- Gambar dikecilkan otomatis lalu disimpan di Firestore (tanpa Firebase Storage).
- File besar (APK, ZIP) taruh di GitHub Releases atau Google Drive, lalu tempel link-nya.
