# MedStore

Boutique en ligne de matériel médical (Tunisie), portée du prototype template vers une vraie stack.

| Couche | Techno |
|---|---|
| Front | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| API | NestJS 11 (REST, `class-validator`, JWT, rate limiting, Helmet) |
| ORM / BDD | Prisma 7 + PostgreSQL 17 |

```
apps/
  api/   NestJS + Prisma (prisma/schema.prisma, seed, modules catalogue/commandes/auth/admin)
  web/   Next.js (pages publiques + /admin)
```
# MedStore

**MedStore** est une application e-commerce conçue pour simplifier l'achat et la gestion des équipements et matériels médicaux.

La plateforme s'adresse aussi bien aux professionnels de santé qu'aux particuliers. Elle propose une expérience d'achat intuitive permettant de découvrir les produits disponibles, consulter leurs caractéristiques, ajouter des articles au panier et passer des commandes.

MedStore comprend également un espace d'administration permettant de gérer le catalogue, les catégories, les stocks et les commandes.

**L'objectif du projet :** proposer une solution numérique moderne, accessible et pratique pour faciliter la commercialisation des équipements médicaux.

### Fonctionnalités principales
- Consultation et recherche de produits médicaux.
- Filtrage et tri du catalogue.
- Consultation des fiches produits.
- Gestion du panier et validation des commandes.
- Gestion des produits, catégories et stocks.
- Administration et suivi des commandes.
- Notifications par e-mail.
## Démarrage

Prérequis : Node 22+, Docker (pour PostgreSQL).

```bash
npm install
cp apps/api/.env.example apps/api/.env          # puis renseigner JWT_SECRET et ADMIN_PASSWORD
cp apps/web/.env.local.example apps/web/.env.local
npm run db:up                                   # PostgreSQL sur :5432
npm run db:migrate -w apps/api -- --name init   # crée et applique la 1re migration (à committer)
npm run db:seed                                 # catalogue + compte admin
npm run dev                                     # API :4000, site :3000
```

Admin : http://localhost:3000/admin (e-mail et mot de passe définis dans `apps/api/.env`).

## Ce qui a changé par rapport au prototype

- **Catalogue, catégories, commandes** : en base PostgreSQL (le prototype utilisait des tableaux en mémoire).
- **Prix calculés côté serveur** : le navigateur n'envoie que `slug` + quantité ; l'API recalcule sous-total, livraison (8 DT, offerte dès 300 DT) et total en millimes (3 décimales du dinar).
- **Numéro de commande aléatoire** (`MS-XXXXXXXX`) et page de confirmation `/confirmation/[numéro]`, qui survit au rechargement.
- **Admin réel** : connexion JWT (cookie `httpOnly`), statistiques, changement de statut des commandes, édition prix / disponibilité / visibilité des produits.
- **Panier** : `localStorage`, rafraîchi depuis le catalogue au chargement (prix à jour, produits retirés supprimés).
- Retirés car sans objet en production : textes « démo », lien Admin dans l'en-tête, sélecteur de langue non branché.

## À remplacer avant la mise en ligne

- `apps/web/src/lib/site.ts` : adresse, téléphone, e-mail, adresse de retrait (valeurs du prototype).
- Textes marketing de la page d'accueil (« +2 500 clients », « 4.8/5 », « -15 % jusqu'au 31 décembre », « agréé »…) : reprise du prototype, à valider ou supprimer.
- Photos : `apps/web/public/products/<slug>.svg` sont des visuels provisoires. Déposez vos images et mettez à jour `Product.image` (chemin ou URL CDN).
- Marques et produits du seed (`apps/api/prisma/seed-data.ts`) : données fictives.
- `apps/web/src/lib/i18n.ts` : dictionnaires FR/EN/AR repris tels quels, pas encore branchés (prévoir `next-intl` + `dir="rtl"`).

## E-mails de commande

À chaque commande : confirmation au client + alerte à `ORDER_NOTIFY_EMAIL`. Quand un administrateur passe une commande en « en préparation », « livrée » ou « annulée », le client reçoit un e-mail (un seul par changement de statut). Un échec d'envoi n'empêche jamais la commande : il est seulement journalisé.

Gmail : activer la validation en 2 étapes sur le compte expéditeur, créer un « mot de passe d'application » (myaccount.google.com/apppasswords), puis renseigner `SMTP_USER` et `SMTP_PASS` dans `apps/api/.env`. Sans ces valeurs, les e-mails sont affichés dans la console de l'API.

## API (préfixe `/api`)

Public : `GET /products` (`q`, `category`, `brand`, `sort`, `inStock`, `featured`, `slugs`, `limit`), `GET /products/:slug`, `GET /categories`, `GET /brands`, `GET /settings`, `POST /orders`, `GET /orders/:number`.
Admin (Bearer JWT) : `POST /auth/login`, `GET /auth/me`, `GET /admin/stats`, `GET /admin/orders?status=`, `PATCH /admin/orders/:number/status`, `GET /admin/products`, `PATCH /admin/products/:id`.

## Tests

`npm test` : règles de prix (arrondis, seuil de livraison gratuite, retrait).

## Production

- `JWT_SECRET` long et aléatoire, mot de passe admin fort ; `WEB_ORIGIN` = domaine du site.
- `npm run db:deploy -w apps/api` pour appliquer les migrations ; `npm run build` puis `npm run start -w apps/api` / `npm run start -w apps/web`.
- Le front appelle l'API uniquement côté serveur (`API_URL`) : l'API peut rester privée.

## Étapes A + B : données de démo et pages légales

- `npm run db:seed:fresh -w apps/api` : remplace le catalogue par les 16 produits de démo (prix et stocks remis à zéro, produits hors démo supprimés).
- `npm run db:seed:demo -w apps/api` : ajoute 8 commandes fictives (`MS-DEMO…`) sans toucher au stock ni envoyer d'e-mail ; `db:seed:demo:reset` les supprime.
- `NEXT_PUBLIC_DEMO=false` (dans `apps/web/.env.local`, puis rebuild) masque le bandeau « site de démonstration ».
- Pages ajoutées : `/mentions-legales`, `/conditions-generales-de-vente`, `/livraison`, `/confidentialite`, `/contact`. Ce sont des textes-types à faire relire avant une vraie mise en ligne. Modifiez `apps/web/src/lib/site.ts` pour les coordonnées.
- Le formulaire de contact envoie un e-mail à `ORDER_NOTIFY_EMAIL` (avec Reply-To = visiteur).
