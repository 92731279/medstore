# MedStore — Récapitulatif du déploiement

_Réalisé le 1er décembre 2026. Aucune valeur secrète n'est écrite dans ce fichier._

## 1. Vue d'ensemble

| Partie | Service | Adresse |
|---|---|---|
| Site (Next.js) | **Vercel** | https://medstore-vert.vercel.app |
| API (NestJS) | **Render** | https://medstore-api-rgyc.onrender.com/api |
| Base de données (PostgreSQL) | **Neon** | région AWS Europe Central 1 (Frankfurt) |
| Code source | **GitHub** | https://github.com/92731279/medstore |
| Surveillance | **UptimeRobot** | ping de `/api/health` toutes les 10 min |

```
Visiteur ──► Vercel (site) ──► Render (API) ──► Neon (données)
                                   ▲
                 UptimeRobot (réveille l'API)
```

Le navigateur ne parle qu'au site Vercel. C'est le site qui appelle l'API, avec une clé secrète partagée (`INTERNAL_API_KEY`).

## 2. GitHub — le code

1. Dépôt `92731279/medstore`, structure monorepo : `apps/api`, `apps/web`, `docs`, `.github/workflows`.
2. Commit puis `git push origin main`. Au premier push, GitHub a refusé le mot de passe ; la connexion par le navigateur (Git Credential Manager) a résolu le problème.
3. Le CI GitHub Actions (`.github/workflows/ci.yml`) lance les tests et le build à chaque push.

Chaque `git push` sur `main` redéploie automatiquement Render et Vercel.

## 3. Neon — la base de données

1. Création du compte et du projet (région **Frankfurt**).
2. Récupération de l'URL de connexion **directe** (sans pooler), de la forme `postgresql://utilisateur:motdepasse@ep-xxx.neon.tech/neondb?sslmode=require`.
3. Remplissage depuis le PC (Render gratuit n'a pas de terminal), dans PowerShell à la racine du projet :

```powershell
$env:DATABASE_URL = "URL-NEON"
$env:ADMIN_EMAIL = "admin@medstore.tn"
$env:ADMIN_PASSWORD = "mot-de-passe-admin"
npm run db:deploy -w apps/api        # 4 migrations
npm run db:seed:fresh -w apps/api    # 5 catégories, 16 produits, compte admin
npm run db:seed:demo -w apps/api     # 8 commandes de démo, codes promo, annonces
```

Résultat : base connectée, tables créées, catalogue et compte admin présents. Les avertissements SSL affichés pendant les migrations sont sans gravité.

## 4. Render — l'API

| Réglage | Valeur |
|---|---|
| Type / nom | Web Service `medstore-api`, Node.js |
| Branche | `main` |
| Région | Oregon (Frankfurt serait plus rapide, plus proche de Neon) |
| Offre | Free |
| Build | `npm install && npm run build -w apps/api` |
| Démarrage | `npm run start:prod -w apps/api` |
| Health check | `/api/health` |

Variables d'environnement :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | URL Neon |
| `JWT_SECRET` | signature des sessions (32 caractères minimum) |
| `INTERNAL_API_KEY` | clé partagée avec Vercel (**même valeur des deux côtés**) |
| `NODE_ENV` | `production` |
| `WEB_ORIGIN`, `WEB_URL` | `https://medstore-vert.vercel.app` (sans `/` final) |
| `SMTP_USER`, `SMTP_PASS`, `ORDER_NOTIFY_EMAIL` | e-mails Gmail (facultatif) |

Vérification : `https://medstore-api-rgyc.onrender.com/api/health` répond `{"status":"ok"}`.

## 5. Vercel — le site

| Réglage | Valeur |
|---|---|
| Dépôt | `92731279/medstore` |
| Framework | Next.js |
| **Root Directory** | `apps/web` |
| `API_URL` | `https://medstore-api-rgyc.onrender.com/api` (avec `/api`) |
| `INTERNAL_API_KEY` | identique à celle de Render |
| `NEXT_PUBLIC_DEMO` | `true` (bandeau « site de démonstration ») |

Déploiement de production : https://medstore-vert.vercel.app.
Si une variable est modifiée sur Vercel, il faut **redéployer** pour qu'elle soit prise en compte.

## 6. UptimeRobot — éviter la mise en veille

Render gratuit endort l'API après 15 min sans visite (réveil ≈ 1 min). Moniteur HTTP sur
`https://medstore-api-rgyc.onrender.com/api/health`, intervalle 10 min, statut **Up**.

## 7. Tests de validation réalisés

- `/api/health` répond `ok`.
- Parcours complet : produit → panier → code promo → commande → page de confirmation avec numéro `MS-…`.
- Connexion `/admin`, commande visible, changement de statut.
- Limite de tentatives : blocage (429) après 5 mauvais mots de passe.

## 8. Mettre à jour le site plus tard

```powershell
git add .
git commit -m "description du changement"
git push origin main     # Render et Vercel redéploient tout seuls
```

Si une **migration** de base est ajoutée : lancer `npm run db:deploy -w apps/api` depuis le PC avec `DATABASE_URL` de Neon.

## 9. Photos des produits

Les photos doivent être **dans le dépôt** (`apps/web/public/products` et `apps/web/public/categories`), sinon elles n'existent pas sur Vercel.
Procédure automatique : voir `docs/IMAGES.md` (`npm run db:images -w apps/api`).

## 10. Limites de l'offre gratuite

- Render : veille après 15 min (atténuée par UptimeRobot), disque non persistant : **les images ajoutées via l'admin disparaissent** au redémarrage → pour une vraie boutique, utiliser un stockage externe (Cloudinary, S3, R2).
- Neon : 1 Go, mise en veille après 5 min (réveil < 1 s).
- Vercel Hobby : usage non commercial uniquement.
- Les informations du site (société, téléphone, adresse, e-mail) sont **fictives** : à remplacer avant toute vraie ouverture (`apps/web/src/lib/site.ts`).

## 11. Problèmes rencontrés et solutions

| Problème | Solution |
|---|---|
| `git push` : « Password authentication is not supported » | connexion GitHub par le navigateur (ou jeton d'accès personnel) |
| `&&` refusé dans PowerShell classique | lancer les commandes une par une, ou utiliser `;` |
| `ECONNREFUSED ::1:4000` au démarrage local | le site démarre avant l'API, sans gravité |
| Photos absentes en ligne | elles étaient hors du dépôt : voir `docs/IMAGES.md` |
