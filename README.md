# Taanal — MVP Mobile PWA, Landing Pré-inscription & Suite Business

Application **Next.js (App Router) + TypeScript + Tailwind CSS + GSAP 3**, prête pour un déploiement immédiat en **PWA sur Vercel**, fidèle à la **Charte Graphique Taanal v1.0** (`#0F172A`, `#6366F1`, `#4F46E5`, `#06B6D4`, `#FF9933`, `#F3F4F6`, polices locales **Poppins** & **Satoshi**).

## Routes principales (19 écrans & parcours)

- `/` — **Landing Page de pré-inscription** (Hero avec mini-téléphone interactif, 3 usages Personnel / Créateur / Business, storytelling GSAP ScrollTrigger, formulaire Waitlist + Pass Early Adopter).
- `/app` — **MVP Mobile PWA** (Authentification, Onboarding 4 étapes, Taanal Zap 10–15 s, Explorer, Classement, Vitrine Créateur & Gated Content, Panneau de Vote transactionnel 6 états, Avis Vocal Web Audio + GSAP, Signalement/Blocage, Mon Espace & Régularité, Studio Créateur, Publication Zap, Notifications, Paramètres PWA & Simulateur QA).
- `/b2b` — **Suite SaaS Taanal Business** (Dashboard & Shortlist isolés, Comparateur **Versus** avec `N/D` explicite et **export CSV réel** + job PDF asynchrone, Campagnes FCFA, Boîte de réception Business).
- `/screens` — **Galerie / Storyboard interactif des 19 écrans** (filtres par parcours + prévisualisation live 390 px / Desktop).

## Développement local

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Déploiement sur Vercel (PWA HTTPS)

### Option 1 — GitHub → Vercel (recommandé)
Ce dossier `taanal-app/` dispose de son propre dépôt Git isolé (`main`).

```bash
git remote add origin https://github.com/<ton-compte>/taanal-app.git
git push -u origin main
```

Ensuite sur [vercel.com/new](https://vercel.com/new) :
1. Importer le dépôt `taanal-app`.
2. Laisser les paramètres Next.js par défaut (`vercel.json` configure automatiquement les en-têtes PWA pour `/sw.js`, `/manifest.webmanifest` et `Permissions-Policy: microphone=(self)`).
3. Cliquer sur **Deploy**.

### Option 2 — Vercel CLI

```bash
npx vercel --prod
```

## Variables d'environnement optionnelles (`.env.example`)

La Waitlist (`/api/waitlist`) fonctionne immédiatement sans configuration. Pour activer une base de données et des e-mails de confirmation en production sur Vercel, renseigner dans **Project Settings → Environment Variables** :
- `NEXT_PUBLIC_SITE_URL` : URL publique Vercel (ex. `https://taanal.vercel.app`)
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` : persistance automatique dans une table `waitlist`
- `RESEND_API_KEY` & `WAITLIST_FROM_EMAIL` : envoi d'e-mail de confirmation avec le code Pass Early Adopter
