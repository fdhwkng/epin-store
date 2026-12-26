# PinAz — E-Pin, Oyun Valyutası və Rəqəmsal Məhsullar Platforması

Azərbaycan dilində müasir oyun valyutası, e-pin, rəqəmsal abunəlik və sosial media xidmətləri mağazası (React + Vite).

## Əsas Xüsusiyyətlər

- **Kataloq və Kateqoriyalar:** PUBG Mobile UC, Free Fire Almaz, Valorant Points (VP), Point Blank TG, Mobile Legends, Steam, PlayStation PSN, YouTube Premium, Spotify Premium, Telegram Premium, Netflix 4K, Windows/Office lisenziyaları və ChatGPT Plus.
- **Tez al (Quick Buy):** Ən çox alınan oyun paketlərinin sıralanmış sürətli alış vitrini.
- **Məhsul Detalı və Paket Seçimi:** Oyunçu ID yoxlaması, paket seçimi, say tənzimləməsi, səbətə atma və ani alış.
- **Sosial Media Böyütmə Paneli:** TikTok, Instagram, YouTube və Telegram üçün real vaxt qiymət kalkulyatoru.
- **Səbət, Promokod və Balans:** `PINAZ10` promokodu ilə 10% endirim, PinAz Balans artırma, WhatsApp köçürmə, könüllü Epoint kart ödənişi və serverdə saxlanılan sifariş tarixçəsi.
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

`/admin` ünvanında parolla qorunan idarəetmə: məhsullar, paket qiymətləri, stoklar, xidmət qiymətləri, sifarişlər və əl ilə çatdırılma. Məlumatlar Postgres-də saxlanılır. Vercel mühit dəyişənləri: PINAZ_DATABASE_URL, PINAZ_ADMIN_PASSWORD, PINAZ_SESSION_SECRET. Schema: db/schema.sql. Sifarişlər WhatsApp köçürməsi (admin ödənişi bank hesabında yoxlayıb təsdiqləyir) və hazır e-pin anbarı ilə işləyir. Admin > Ödəniş və təchizatçı bölməsində telefon, kodlar və paket xəritələndirməsi idarə olunur. Kodlar AES-GCM ilə şifrələnir; PINAZ_SESSION_SECRET sabit saxlanmalıdır. Epoint istəyə bağlıdır: PINAZ_EPOINT_PUBLIC_KEY, PINAZ_EPOINT_PRIVATE_KEY, merchant panelində result URL olaraq /api/store?action=epoint-callback. KingShop reseller API üçün PINAZ_KINGSHOP_API_KEY, hesabın balansı, API icazəsi, IP whitelist və paket mapping tələb olunur. Heç biri yalnız açar daxil etməklə avtomatik aktiv edilmir; admin panelində ayrıca aktivləşdirilir. Balans artırılması aktiv deyil.
