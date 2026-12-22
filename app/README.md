# Stella Lodge Tahiti
Site vitrine Next.js App Router, React, TypeScript et Tailwind CSS. Contenus prérendus, police et médias locaux. Projet testé avec Node 26 et npm 11.

## Lancement local
Depuis le dossier décompressé, exécuter dans cet ordre

    npm ci
    npm run build
    npm start -- -H 127.0.0.1 -p 3187

Ouvrir http://127.0.0.1:3187. Pour modifier le code, utiliser npm run dev à la place du serveur de production. Depuis un autre terminal avec Chrome installé, lancer les contrôles sur la version de production avec node tests/parcours.cjs http://127.0.0.1:3187.

## Production
https://stella-lodge-tahiti.vercel.app — projet Vercel stella-lodge, racine app. Le formulaire prépare un message à envoyer depuis la messagerie du visiteur, sans enregistrement ni envoi serveur. Les dates et le tarif sont confirmés par l’hôte. Le domaine personnalisé est à rétablir et l’indexation reste désactivée.

Vercel suit la branche main du dépôt Maru987/StellaLodge et compile ce dossier app. Exécuter les commandes depuis app. Vérifier les changements avant tout push sur main car celui-ci peut mettre à jour la production.

## Envoi direct des demandes
Avec `ALERTE_RESEND_KEY` dans Vercel, le formulaire enregistre la demande dans Supabase par `app/api/demande` et prévient l’hôte par e-mail. Sans cette clé, il prépare le message comme avant. `.env.production` ne contient que des valeurs publiques. Ajouter `ADMIN_URL` quand l’admin est en ligne, puis redéployer. Contrôle : `node --test tests/alerte.test.ts`.
