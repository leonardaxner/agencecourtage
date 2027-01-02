# Aurel — Publicité sociale & SEO

Ce guide couvre tout ce qui a été mis en place pour acquérir des clients via les réseaux sociaux et les moteurs de recherche, sans modifier le design ni les animations du template.

---

## 1. Configuration des pixels et balises

Copier `.env.example` vers `.env` puis renseigner uniquement les identifiants des plateformes utilisées :

```bash
cp .env.example .env
npm run dev
```

| Variable | Plateforme | Chargée si |
| --- | --- | --- |
| `VITE_SITE_URL` | Domaine public (canonical, Open Graph, JSON-LD) | Toujours |
| `VITE_GTM_ID` | Google Tag Manager (`GTM-…`) | Consentement **Mesure d’audience** |
| `VITE_GA_ID` | Google Analytics 4 (`G-…`) | Consentement **Mesure d’audience** |
| `VITE_GOOGLE_ADS_ID` | Google Ads (`AW-…`) | Consentement **Mesure d’audience** |
| `VITE_GOOGLE_ADS_CONVERSION_LABEL` | Label de conversion Google Ads | Consentement **Mesure d’audience** |
| `VITE_META_PIXEL_ID` | Meta Pixel (Facebook / Instagram) | Consentement **Publicités ciblées** |
| `VITE_LINKEDIN_PARTNER_ID` | LinkedIn Insight Tag | Consentement **Publicités ciblées** |
| `VITE_LINKEDIN_CONVERSION_ID` | ID de conversion LinkedIn | Consentement **Publicités ciblées** |
| `VITE_TIKTOK_PIXEL_ID` | TikTok Pixel | Consentement **Publicités ciblées** |

Toutes les variables sont **optionnelles** : tant qu’elles sont vides, aucun script tiers n’est injecté. Après modification du `.env`, redémarrer Vite et relancer `npm run build` pour le déploiement.

### Consentement (EEA / Liechtenstein)
- Aucun traceur publicitaire ou analytique n’est chargé avant le choix de l’utilisateur (`src/components/ConsentBanner.tsx`, `src/lib/analytics.ts`).
- « Refuser » est aussi accessible que « Tout accepter » ; « Personnaliser » permet de séparer audience et publicité.
- Le choix est conservé dans `localStorage` (`aurel_consent_v1`) et modifiable à tout moment via le lien **Cookies** du pied de page.
- Le bandeau apparaît après le loader d’introduction (z-index 90 < loader 100).

---

## 2. Événements et attribution

`src/lib/analytics.ts` envoie les événements suivants (vers `dataLayer`, GA4, Google Ads, Meta, LinkedIn et TikTok selon le consentement) :

| Événement | Déclencheur | Plateformes |
| --- | --- | --- |
| `page_view` | Chargement / consentement accordé | dataLayer, GA4, Meta, LinkedIn (auto) |
| `cta_click` | Clic sur un CTA (`#contact`, `#services`, `#projects`, bouton d’envoi) via un écouteur délégué | dataLayer, GA4 |
| `scroll_depth` | 25 / 50 / 75 / 90 % de lecture (une fois par palier) | dataLayer, GA4 |
| `generate_lead` | **Soumission du formulaire de contact** (`Contact.tsx`) | dataLayer, GA4, Google Ads (`conversion`), Meta (`Lead`), LinkedIn (`lintrk`), TikTok (`Contact`) |
| `view_content` | Sélection d’une solution dans Services (si ajouté) | dataLayer, GA4 |

L’événement `generate_lead` inclut `form`, `need` (besoin sélectionné), `budget`, `currency: CHF` et les paramètres d’attribution.

### Attribution conservée pendant la session
`captureAttribution()` lit `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `fbclid`, `li_fat_id`, `ttclid`, `msclkid` et les conserve en `sessionStorage` (`aurel_attribution_v1`) pour les rattacher à la conversion, même si le visiteur navigue avant de remplir le formulaire.

### Convention UTM recommandée
```
https://aurel-finance.li/?utm_source=meta&utm_medium=paid_social&utm_campaign=credit_immobilier_ch&utm_content=carrousel_a&utm_term=vaduz
```
- `utm_source` : `meta`, `linkedin`, `google`, `tiktok`
- `utm_medium` : `paid_social`, `cpc`, `retargeting`
- `utm_campaign` : `credit_immobilier_ch`, `pme_financement_li`, `refinancement_europe`
- `utm_content` : variante créative (`video_15s`, `carrousel_a`, `statique_b`)
- `utm_term` : cible / intention (`vaduz`, `hypotheque`, `credit_entreprise`)

---

## 3. Campagnes sociales — pistes prêtes à tester

> **Important avant toute diffusion** : les chiffres, témoignages et noms d’établissements du site sont des **données de démonstration**. Pour une campagne réelle, les remplacer par des données vérifiables et conforme aux obligations légales (voir § 5).

### Canaux et audiences
| Canal | Objectif | Audience suggérée |
| --- | --- | --- |
| **Meta (Facebook / Instagram)** | Notoriété + leads | 30–55 ans, CH / LI / frontière franco-suisse, intérêts immobilier, investissement, gestion de patrimoine ; retargeting des visiteurs (pixel + `cta_click`) |
| **LinkedIn** | PME & investisseurs | Dirigeants de PME (10–200 salariés), CFO, indépendants, Liechtenstein / Suisse alémanique & romande / DACH |
| **Google Ads Search** | Intention forte | `courtier crédit suisse`, `crédit immobilier liechtenstein`, `refinancement hypothèque`, `financement PME suisse`, `mise en relation banque crédit` |
| **TikTok** | Sensibilisation jeunes acquéreurs | 25–40 ans, CH / LI, formats courts « comment fonctionne un courtage » (à réserver à un budget test) |

### Catégories spéciales (obligatoire)
- **Meta** : activer la catégorie spéciale **Crédit** (« Special Ad Category – Credit ») : certains ciblages démographiques/détailés sont interdits pour les produits de crédit.
- **Google Ads** : déclarer **Produits et services financiers** / **Crédit** ; certaines restrictions de ciblage s’appliquent en Suisse et dans l’EEE.
- **LinkedIn** : déclarer les publicités de services financiers si demandé ; audience par fonction/taille d’entreprise plutôt que par données sensibles.

### Textes d’annonces (FR, à valider juridiquement)
1. **Crédit immobilier** — *« Un financement clair, sans parcours compliqué. Aurel compare les offres de banques agréées en Suisse, au Liechtenstein et en Europe, et vous accompagne jusqu’à la signature. Étude sans engagement → »*
2. **PME** — *« Votre entreprise prépare un investissement ? Nous montons votre dossier et le présentons aux établissements adaptés, avec un interlocuteur unique. Parlons de votre projet → »*
3. **Retargeting** — *« Vous avez commencé une étude de financement avec Aurel ? Reprenez où vous en étiez : réponse sous un jour ouvrable, honoraires annoncés à l’avance. »*
4. **Investissement** — *« Structurer son patrimoine avec méthode : accès à des véhicules régulés et comparaison transparente. Cabinet basé à Vaduz. »*

### Créatifs
- Visuel principal déjà prêt pour les aperçus et annonces : `/images/og-aurel.jpg` (1200×630).
- Photos de la bibliothèque `/images/` (ton bone/argile cohérent) pour carrousels : `hero.jpg`, `about.jpg`, `service-1.jpg` à `service-5.jpg`, `project-1.jpg`, `project-2.jpg`.
- CTA recommandé : « Parler à un courtier » / « Étude sans engagement » → `#contact` (avec UTM).

---

## 4. SEO technique implémenté

- `index.html` : `lang="fr"`, title et meta description orientés « courtage en crédit Liechtenstein / Suisse », keywords, `robots`, canonical, `hreflang`, Open Graph, Twitter cards.
- **Données structurées JSON-LD** (`@graph`) : `FinancialService` (adresse Vaduz, téléphone +423, email, horaires, zones desservies LI/CH/EU, fondateurs, catalogue des 5 services), `WebSite`, `WebPage`.
- `public/sitemap.xml`, `public/robots.txt`, `public/site.webmanifest`, `public/favicon.svg` + PNG 192/512.
- `src/i18n/index.tsx` : synchronise `lang`, title, meta, canonical, hreflang, OG / Twitter et JSON-LD avec la langue active et `VITE_SITE_URL` si le domaine change.
- Performance : `preconnect` Google Fonts, `preload` du hero, `loading="lazy"` + `decoding="async"` sur les images hors écran.
- Accessibilité : lien d’évitement « Aller au contenu », `aria-label` sur les navigations, alt descriptives, hiérarchie h1/h2 conservée.

### Checklist avant mise en ligne
1. Remplacer `aurel-finance.li` par le domaine réel (dans `index.html`, `public/robots.txt`, `public/sitemap.xml`, `.env`) puis `npm run assets` si le visuel OG change.
2. Configurer HTTPS, Google Search Console, soumettre `sitemap.xml`, créer une fiche **Google Business Profile** pour l’adresse de Vaduz.
3. Renseigner les IDs de pixels dans `.env`, déployer, puis vérifier les événements dans l’onglet Réseau et les gestionnaires de balises (mode débogage Meta / GA4 DebugView / Google Tag Assistant).
4. Tester le parcours complet : UTM → visite → refus/acceptation des cookies → formulaire → `generate_lead` attribué.
5. Juridique : mentions légales, politique de confidentialité, information sur le statut de courtier et les éventuelles commissions, ainsi qu’un avertissement sur les risques du crédit si exigé par les règles locales.

---

## 5. Conformité & données de démonstration

Le Liechtenstein (EEE) et la Suisse imposent un cadre strict pour la publicité au crédit : consentement préalable aux traceurs, information claire sur les honoraires et les conflits d’intérêts, interdiction des promesses de taux garantis ou de « crédit sans vérification ». Les chiffres (« 850+ dossiers », « 42 établissements »), les avis clients et les noms d’établissements actuellement affichés sont fictifs : **à remplacer par des données réelles et documentées avant toute campagne payante**.
