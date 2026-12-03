# Mot de passe oublié + recherche Ctrl+K

## Mot de passe oublié
1. Le client clique « Mot de passe oublié ? » sur la page de connexion et saisit son e-mail.
2. L'API répond toujours la même chose (on ne révèle jamais si un compte existe) et, si le compte existe, envoie un e-mail avec un lien valable **1 heure**, utilisable **une seule fois**.
3. Seul le *hash* SHA-256 du jeton est stocké en base (table `PasswordReset`) ; une nouvelle demande annule la précédente.
4. Limites anti-abus : 3 demandes/min et 5 tentatives/min par visiteur.

### Configuration (Render → Environment)
| Variable | Valeur |
|---|---|
| `SMTP_USER` | l'adresse Gmail d'envoi |
| `SMTP_PASS` | un **mot de passe d'application** Google (pas le mot de passe Gmail) |
| `WEB_URL` | `https://medstore-vert.vercel.app` (déjà fait) |

Sans `SMTP_USER`/`SMTP_PASS`, le lien est écrit dans les logs de l'API (ligne `[e-mail non envoyé]`) : pratique pour tester.

### Mise en ligne
Une nouvelle table est nécessaire : `npm run db:deploy -w apps/api` avec `DATABASE_URL` = l'URL Neon (voir le message de livraison).

## Recherche instantanée
`Ctrl + K` (ou `⌘ + K`) ouvre la fenêtre ; un clic sur la barre de recherche du haut aussi. Elle cherche dans les noms (français, anglais, arabe), marques et catégories, sans tenir compte des accents. Flèches ↑↓ + Entrée pour ouvrir, Échap pour fermer.
