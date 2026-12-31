# Pemendek URL

Website untuk mengubah URL panjang menjadi link pendek. Tanpa login, dengan alias kustom, QR code, dan daftar link yang sudah dibuat.

> Halaman utama menampilkan semua link di database. Siapa pun yang tahu alamat website ini bisa melihatnya.

Dibuat dengan Next.js, Tailwind CSS, Drizzle ORM, dan Postgres (Neon di produksi).

## Menjalankan di komputer

Perlu Node.js 22 ke atas dan Docker.

```bash
npm install
cp .env.example .env.local   # lalu isi RATE_LIMIT_SECRET
npm run db:up                # Postgres di port 5433
npm run db:migrate
npm run dev
```

Buka http://localhost:3000.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run lint`, `npm run typecheck` | Pemeriksaan kode |
| `npm test` | Tes validasi |
| `npm run test:db` | Tes database; perlu `npm run db:up`, memakai database terpisah `url_shorter_test` |
| `npm run db:generate` | Membuat file migrasi setelah `src/db/schema.ts` diubah |
| `npm run db:migrate` | Menerapkan migrasi |

## Deploy ke Vercel

1. Push repo ini ke GitHub, lalu import di [vercel.com/new](https://vercel.com/new). Deploy pertama akan gagal sampai langkah 2 dan 3 selesai.
2. Di tab **Storage**, tambahkan **Neon** dan hubungkan ke project. `DATABASE_URL` terisi otomatis.
3. Di **Settings → Environment Variables**, isi:
   - `NEXT_PUBLIC_APP_URL`: alamat produksi, misalnya `https://nama-project.vercel.app`
   - `RATE_LIMIT_SECRET`: hasil `openssl rand -hex 32`
4. Buat tabel di Neon dari komputermu. Salin connection string **tanpa pooler** dari dashboard Neon:
   ```bash
   DATABASE_URL_UNPOOLED="postgresql://..." npm run db:migrate
   ```
5. Jalankan **Redeploy** di Vercel.

`NEXT_PUBLIC_APP_URL` dibaca saat build, jadi lakukan redeploy setiap kali domain berubah. Ulangi langkah 4 setiap kali ada migrasi baru.

## API

`POST /api/links` dengan body `{ "url": "https://contoh.com", "alias": "opsional" }`

| Status | Arti |
|---|---|
| `201` | `{ "shortUrl": "...", "url": "..." }` |
| `400` | Input tidak valid |
| `409` | Alias sudah dipakai |
| `429` | Lebih dari 10 permintaan per menit dari satu IP |

Respons gagal berbentuk `{ "errors": { "url"?, "alias"?, "form"? } }`.
