# agencecourtage — Aurel

Site vitrine d'**Aurel**, cabinet de courtage en crédit et financement basé à Vaduz (Liechtenstein), adapté du template Oriel : même structure, palette, typographies et animations, avec des données et visuels adaptés au courtage européen.

## Démarrage

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # vérification TypeScript + build de production
npm run assets    # régénère og-aurel.jpg et les icônes PNG
```

Stack : React 18 + Vite + Tailwind CSS 3 (aucun composant UI externe).

## Publicité & SEO

- Balises SEO / Open Graph / Twitter + JSON-LD (`FinancialService`), `sitemap.xml`, `robots.txt`, manifest et icônes : voir [`docs/PUBLICITE_ET_SEO.md`](docs/PUBLICITE_ET_SEO.md).
- Pixels (Google Ads / GA4 / GTM / Meta / LinkedIn / TikTok), bannière de consentement EEA, événements `generate_lead` et attribution UTM : configurer via `.env` (modèle `.env.example`).
- **Attention** : chiffres, témoignages et noms de partenaires sont des données de démonstration à remplacer avant toute campagne payante.
