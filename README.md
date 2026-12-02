# MedStore — boutique de matériel médical

E-commerce complet (Tunisie) : catalogue, panier, commande à la livraison, comptes clients, suivi de commande, back-office d'administration, 3 langues (FR / AR avec RTL / EN) et mode sombre.
Projet réalisé en solo, avec une société **fictive** (« MedStore Démo ») : aucune commande réelle n'est traitée.

**Démo en ligne** : https://medstore-vert.vercel.app. Puis git add README.md, git commit -m "lien demo", git push·
 **Admin** : `/admin` (identifiants de démo fournis sur demande)

![Accueil](docs/screenshots/01-accueil.jpg)

| Catalogue | Fiche produit | Panier (tiroir) |
|---|---|---|
| ![](docs/screenshots/02-catalogue.jpg) | ![](docs/screenshots/03-produit.jpg) | ![](docs/screenshots/04-panier-tiroir.jpg) |

| Code promo | Suivi de commande | Favoris |
|---|---|---|
| ![](docs/screenshots/05-panier-promo.jpg) | ![](docs/screenshots/06-confirmation-suivi.jpg) | ![](docs/screenshots/07-favoris.jpg) |

| Mode sombre | Arabe (RTL) | Mobile |
|---|---|---|
| ![](docs/screenshots/08-mode-sombre.jpg) | ![](docs/screenshots/09-arabe-rtl.jpg) | ![](docs/screenshots/10-mobile.jpg) |

![Tableau de bord admin](docs/screenshots/11-admin-tableau-de-bord.jpg)

## Fonctionnalités

**Boutique**
- Catalogue de 16 produits / 5 catégories, recherche, fiches produit, favoris (conservés dans le navigateur)
- Panier en tiroir avec barre de progression vers la livraison offerte (dès 300 DT), codes promo (% ou montant fixe, minimum d'achat, dates, quota)
- Commande sans compte ou avec compte, paiement à la livraison ou retrait ; numéro aléatoire `MS-XXXXXXXX`
- Frise de suivi (reçue → en préparation → livrée), délai estimé hors dimanche, page « Suivre ma commande »
- Alerte « prévenez-moi quand c'est de nouveau en stock » (e-mail automatique au réapprovisionnement)
- Comptes clients (inscription par e-mail ou téléphone, adresses enregistrées, historique), bouton WhatsApp, annonces et événements
- FR / AR (écriture de droite à gauche) / EN, mode clair / sombre, vidéo d'accueil, pages légales, bandeau cookies

**Administration**
- Tableau de bord : chiffre d'affaires, ventes sur 14 jours, produits les plus vendus, stock faible
- Gestion des produits (prix, stock par quantité, images), catégories, commandes (statuts, lien WhatsApp client), codes promo, annonces
- Export CSV des commandes · e-mail à chaque nouvelle commande

## Architecture

```mermaid
flowchart LR
  U[Navigateur] -->|HTML + actions serveur| W[Next.js 16<br/>Vercel]
  W -->|REST + x-internal-key + IP visiteur| A[NestJS 11<br/>Render]
  A -->|Prisma 7 + adapter pg| D[(PostgreSQL<br/>Neon)]
  A -->|SMTP| M[Gmail]
  U -.->|liens| WA[WhatsApp]
```

Le navigateur ne parle **jamais** directement à l'API : le site Next.js sert de passerelle (actions serveur, cookies `httpOnly`).

```
apps/
  api/   NestJS + Prisma (catalogue, commandes, comptes, promos, annonces, alertes, admin, santé)
  web/   Next.js App Router (boutique, compte, /admin)
docs/    DEPLOIEMENT.md, captures
render.yaml · .github/workflows/ci.yml
```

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

## Choix techniques et sécurité

- **Prix recalculés côté serveur** en millimes (entiers) : le navigateur n'envoie que le produit et la quantité, jamais un prix.
- **Stock** décrémenté de façon atomique (pas de survente en cas de commandes simultanées) ; **codes promo** incrémentés par `UPDATE … WHERE usedCount < maxUses`.
- **Authentification** : JWT en cookie `httpOnly`, mots de passe hachés (bcrypt) ; deux espaces (admin / client) aux secrets distincts, donc jetons non interchangeables.
- **Limitation de débit** (connexion, inscription, codes promo, contact) par visiteur réel, même derrière un proxy (clé interne + IP transmise, falsification ignorée).
- Validation stricte des entrées (`class-validator`), Helmet, CORS restreint, messages d'erreur génériques pour les codes promo et les connexions.
- 29 tests Jest (prix, promos, comptes, limitation de débit, e-mails) + CI GitHub Actions.

## Lancer en local

Prérequis : Node 22+, Docker (PostgreSQL).

```bash
npm install
cp apps/api/.env.example apps/api/.env          # renseigner JWT_SECRET (32+ car.) et ADMIN_PASSWORD
cp apps/web/.env.local.example apps/web/.env.local
npm run db:up                                   # PostgreSQL sur :5432
npm run db:migrate -w apps/api                  # tables
npm run db:seed:fresh -w apps/api               # catalogue + compte admin
npm run db:seed:demo -w apps/api                # commandes, promos et annonces d'exemple (facultatif)
npm run dev                                     # API :4000, site :3000
```

Admin : <http://localhost:3000/admin>. Codes promo de démo : `BIENVENUE10`, `SANTE20`.
Tests : `npm test`. Sans identifiants SMTP, les e-mails s'affichent dans la console.

## Déploiement

Guide pas à pas (Neon + Render + Vercel, gratuit) : **[docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md)**.

## Pistes d'évolution

Réinitialisation du mot de passe par e-mail · recherche instantanée (Ctrl+K) · demande de devis professionnel · SEO (sitemap, données structurées) · traduction AR/EN des dernières pages · stockage externe des images (Cloudinary/S3) · paiement en ligne.

_Projet pédagogique : société, produits et prix fictifs._
