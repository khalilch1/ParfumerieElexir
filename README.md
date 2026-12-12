# Elixir Parfumerie

Boutique e-commerce de parfumerie de luxe (Maroc, MAD, TVA 20 % incluse), en français.

- **Backend** : Medusa v2 (Node/TypeScript, PostgreSQL) — `apps/backend`, admin sur `http://localhost:9000/app`
- **Boutique** : Next.js (App Router) + Tailwind + Framer Motion — `apps/storefront`, sur `http://localhost:8000`
- **Recherche** : module Search natif de Medusa (provider PostgreSQL, facettes marque/famille/genre/notes/prix). Meilisearch est prévu dans `docker-compose.yml` comme alternative, mais n'est pas branché dans le code.
- **E-mails** : React Email + Resend (journal console si aucune clé)

- **Paiement** : paiement à la livraison (par défaut) + Stripe en mode test si une clé est fournie

## Installation

Prérequis : Node 22+ (testé en 24), npm 10+. PostgreSQL 15+ : soit Docker (`docker compose up -d`), soit la base embarquée fournie (sans Docker).

```powershell
npm install
copy apps\backend\.env.example apps\backend\.env      # puis adapter si besoin
node tools/db.mjs                                      # base embarquée (laisser ouvert) — ou docker compose up -d
npm run migrate                                        # dans un autre terminal
npm run assets                                         # génère le catalogue et les visuels (déjà versionnés, facultatif)
npm run seed                                           # région Maroc, ~20 parfums, promos, avis, pages…
```

Le seed affiche la **clé publiable** : copiez-la dans `apps/storefront/.env.local` (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, modèle : `apps/storefront/.env.example`).

Créer le premier administrateur (il devient automatiquement « propriétaire ») :

```powershell
cd apps\backend
npx medusa user -e vous@exemple.ma -p "UnMotDePasseSolide"
```

Lancer :

```powershell
npm run dev            # backend :9000 + boutique :8000
```

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | backend + boutique en développement |
| `npm run build` | build de production |
| `npm run seed` | données de démonstration (idempotent) |
| `npm run db:reset` | supprime et recrée la base (puis `migrate` + `seed`) |
| `npm test` | tests unitaires (Vitest) |
| `npm run e2e` | tests Playwright (`npx playwright install chromium` la première fois) |

## Variables d'environnement (backend)

`DATABASE_URL`, `JWT_SECRET`, `COOKIE_SECRET`, `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS`, `BACKEND_URL`, `STOREFRONT_URL`.
Facultatives : `STRIPE_API_KEY` + `STRIPE_WEBHOOK_SECRET` (clés **test** `sk_test_…`), `RESEND_API_KEY` + `EMAIL_FROM`, S3/MinIO pour les fichiers.
Ne committez jamais de vrais secrets.

## Rôles du back-office

Propriétaire, Gestionnaire, Préparateur de commandes, Marketing — attribués dans **Équipe & rôles** (admin). Voir `docs/GUIDE-BACK-OFFICE.md`. Le premier compte créé est propriétaire ; un nouveau compte sans rôle n'a que les droits de préparateur.

## Ce qui est fait… et ce qui ne l'est pas (honnêteté)

- Les **visuels produits sont des illustrations générées** (flacons stylisés), à remplacer par vos photos.
- Les **textes légaux** (CGV, mentions, confidentialité) sont des **modèles** à faire valider par un juriste marocain.
- Les **avis de démonstration** sont fictifs (supprimez-les depuis Admin → Avis clients avant l'ouverture).
- **Stripe n'est pas disponible au Maroc en production** : le mode test sert à la démo ; en production, utilisez le paiement à la livraison et/ou une passerelle locale (CMI, Payzone) — voir `docs/DEPLOIEMENT.md`.
- **Google Sign-In, PayPal, Resend, S3** nécessitent vos propres clés/comptes ; la structure est prête, rien n'est activé sans clé.
- Les **factures PDF / bons de livraison** et l'**import-export CSV des produits** s'appuient sur les fonctions natives de Medusa (export des commandes/produits) ; les PDF personnalisés ne sont pas encore générés.
- Le test Playwright est fourni mais doit être lancé chez vous (téléchargement de Chromium).
