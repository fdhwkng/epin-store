# PinAz — E-Pin, Oyun Valyutası və Rəqəmsal Məhsullar Platforması

Azərbaycan dilində müasir oyun valyutası, e-pin, rəqəmsal abunəlik və sosial media xidmətləri mağazası (React + Vite).

## Əsas Xüsusiyyətlər

- **Kataloq və Kateqoriyalar:** PUBG Mobile UC, Free Fire Almaz, Valorant Points (VP), Point Blank TG, Mobile Legends, Steam, PlayStation PSN, YouTube Premium, Spotify Premium, Telegram Premium, Netflix 4K, Windows/Office lisenziyaları və ChatGPT Plus.
- **Tez al (Quick Buy):** Ən çox alınan oyun paketlərinin sıralanmış sürətli alış vitrini.
- **Məhsul Detalı və Paket Seçimi:** Oyunçu ID yoxlaması, paket seçimi, say tənzimləməsi, səbətə atma və ani alış.
- **Sosial Media Böyütmə Paneli:** TikTok, Instagram, YouTube və Telegram üçün real vaxt qiymət kalkulyatoru.
- **Səbət, Promokod və Balans:** `PINAZ10` promokodu ilə 10% endirim, PinAz Balans artırma, Visa/Mastercard/BirBank/m10 ödəniş seçimləri və kopyalana bilən E-Pin sifariş tarixçəsi (`localStorage` ilə saxlanılır).
- **Açıq / Tünd Rejim & Valyuta Dəyişdirici:** `AZN (₼)`, `USD ($)`, `TRY (₺)` valyutaları və `Ctrl + K` sürətli axtarış pəncərəsi.

## Quraşdırma və Başlatma

```bash
npm install
npm run dev
```

İstehsal (production) yığımı üçün:

```bash
npm run build
```

## Admin panel

`/admin` ünvanında parolla qorunan idarəetmə: məhsullar, paket qiymətləri, stoklar, xidmət qiymətləri, sifarişlər və əl ilə çatdırılma. Məlumatlar Postgres-də saxlanılır. Vercel mühit dəyişənləri: PINAZ_DATABASE_URL, PINAZ_ADMIN_PASSWORD, PINAZ_SESSION_SECRET. Schema: db/schema.sql. Sifarişlər ödəniş gözləyən kimi qeydə alınır; real ödəniş və təchizatçı API-si ayrıca qoşulmalıdır. Balans artırılması hazırda aktiv deyil. Stok əl ilə izlənir.
