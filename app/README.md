# Stella Lodge Tahiti
Site vitrine Next.js App Router, React, TypeScript et Tailwind CSS. Contenus prérendus, police et médias locaux. Projet testé avec Node 26 et npm 11.

## Lancement local
Depuis le dossier décompressé, exécuter dans cet ordre

    npm ci
    npm run build
    npm start -- -H 127.0.0.1 -p 3187

Ouvrir http://127.0.0.1:3187. Pour modifier le code, utiliser npm run dev à la place du serveur de production. Depuis un autre terminal avec Chrome installé, lancer les contrôles sur la version de production avec node tests/parcours.cjs http://127.0.0.1:3187.

## Production
https://stellalodgetahiti.com — projet Vercel stella-lodge, racine app. Les anciennes adresses y renvoient. Les dates et le tarif sont confirmés par l’hôte. Le site est ouvert aux moteurs de recherche.

Vercel suit la branche main du dépôt Maru987/StellaLodge et compile ce dossier app. Exécuter les commandes depuis app. Vérifier les changements avant tout push sur main car celui-ci peut mettre à jour la production.

## Envoi direct des demandes
Avec `ALERTE_RESEND_KEY` dans Vercel, le formulaire enregistre la demande dans Supabase par `app/api/demande` et prévient l’hôte par e-mail. Sans cette clé, il prépare le message comme avant. `.env.production` ne contient que des valeurs publiques. Contrôle : `node --test tests/alerte.test.ts`.
