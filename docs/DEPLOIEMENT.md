# Déploiement : Render (API + base) et Vercel (boutique)

Ordre à respecter : **1. GitHub → 2. Render → 3. Vercel → 4. liens CORS → 5. données de démo → 6. contrôles.**

## 1. Mettre le code sur GitHub
Render et Vercel déploient depuis un dépôt Git (privé de préférence).
```powershell
git init
git add .
git commit -m "Elixir Parfumerie"
git branch -M main
git remote add origin https://github.com/<vous>/elixir-parfumerie.git
git push -u origin main
```
Les fichiers `.env`, `.pgdata` et `node_modules` sont exclus par `.gitignore` : aucun secret n'est publié.

## 2. Render (API Medusa + PostgreSQL)
1. Render → **New → Blueprint** → choisir le dépôt. Le fichier `render.yaml` crée la base `elixir-db` et le service `elixir-backend` (plan *starter*, 512 Mo minimum requis par Medusa).
2. Une fois créé, noter l'URL du service (ex. `https://elixir-backend.onrender.com`) et renseigner dans **Environment** :
   - `BACKEND_URL` = cette URL
   - `STORE_CORS`, `AUTH_CORS`, `STOREFRONT_URL` = URL Vercel (étape 4)
   - `ADMIN_CORS`, `AUTH_CORS` doivent aussi contenir l'URL du backend
   - facultatif : `RESEND_API_KEY`, `EMAIL_FROM`, `STRIPE_API_KEY` (clé **test**)
3. Le démarrage exécute les migrations automatiquement. Vérifier `https://…/health`, puis l'admin sur `https://…/app`.

## 3. Vercel (boutique Next.js)
1. Vercel → **Add New → Project** → même dépôt.
2. **Root Directory : `apps/storefront`** (le `vercel.json` installe depuis la racine du monorepo).
3. Variables d'environnement :
   - `NEXT_PUBLIC_MEDUSA_BACKEND_URL` = URL Render
   - `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` = clé publiable (étape 5)
   - `NEXT_PUBLIC_DEFAULT_REGION` = `ma`
   - `NEXT_PUBLIC_BASE_URL` = URL Vercel
4. Déployer.

## 4. Relier les deux
Dans Render, mettre l'URL Vercel dans `STORE_CORS`, `AUTH_CORS` et `STOREFRONT_URL`, puis **redéployer**. Sans cela le navigateur bloque les appels de la boutique.

## 5. Créer l'administrateur et les données de démo
Le shell Render est payant ; le plus simple est de lancer les commandes **depuis votre PC** contre la base distante (Render → base → *External Database URL*).
```powershell
$env:DATABASE_URL = "<External Database URL>"
$env:DATABASE_SSL = "true"
$env:BACKEND_URL  = "https://elixir-backend.onrender.com"
cd apps\backend
npx medusa user -e vous@exemple.ma -p "MotDePasseSolide"
npm run seed
```
`BACKEND_URL` doit être défini **avant** le seed : les images produits pointent vers `…/static/products/…`. Le seed affiche la **clé publiable** : la copier dans Vercel (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`) puis redéployer la boutique.

## 6. Contrôles avant ouverture
- `/health` répond, l'admin s'ouvre, la boutique affiche les parfums avec leurs images.
- Passer une commande test (paiement à la livraison), vérifier l'e-mail de confirmation.
- Supprimer les avis fictifs et la commande de test, changer les mots de passe de démonstration.

## Points d'attention
- **Fichiers** : le disque Render est éphémère. Les images du seed sont dans le dépôt (`apps/backend/static`) et reviennent à chaque déploiement, mais les images **téléversées depuis l'admin** disparaissent : configurer un stockage S3/R2 (module File) avant d'en ajouter.
- **Redis** : non requis pour une seule instance ; à ajouter si vous passez à plusieurs instances.
- **Mise en veille** : un plan gratuit Render s'endort après inactivité (premier chargement lent) ; utiliser un plan payant en production.
- **Paiement au Maroc** : Stripe n'ouvre pas de compte marchand marocain ; garder Stripe en test, paiement à la livraison actif, et prévoir CMI/Payzone.
- **Domaine** : ajouter votre domaine dans Vercel et Render, puis mettre à jour les variables CORS et `*_URL`.
- **Sécurité** : HTTPS (automatique), secrets uniquement dans les variables d'environnement, déclaration CNDP (loi 09-08), textes légaux validés par un juriste.
