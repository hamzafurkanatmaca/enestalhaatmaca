# enestalhaatmaca.com

Enes Talha Atmaca Sigorta — kurumsal tanıtım sitesi.

- **Statik site:** `public/` (HTML + CSS + JS, framework yok)
- **Worker:** `src/index.js` — statik dosyaları sunar, `www.` isteklerini çıplak alan adına yönlendirir
- **Yapılandırma:** `wrangler.jsonc` (alan adları dahil)

## Geliştirme

```bash
npm install
npm run dev      # http://localhost:8787
```

## Yayınlama

`main` dalına yapılan her push, Cloudflare Workers Builds tarafından otomatik olarak
`npx wrangler deploy` ile yayınlanır.
