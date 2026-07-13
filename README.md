# Déploiement du Backend FedaPay

Ce backend sert d'intermédiaire sécurisé entre l'application Android TechStore et l'API FedaPay, garantissant que votre clé secrète n'est jamais exposée dans l'APK.

## Prérequis
- Node.js (v16 ou supérieur)
- Un compte FedaPay avec vos clés API (Sandbox ou Live)

## Installation en Local

1. Ouvrez un terminal dans ce dossier `backend`.
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Configurez votre clé secrète dans le fichier `.env` :
   ```
   FEDAPAY_SECRET_KEY=votre_cle_secrete_fedapay
   PORT=3000
   ```
4. Lancez le serveur :
   ```bash
   npm start
   ```
Le serveur sera accessible sur `http://localhost:3000`.

## Déploiement en Production (ex: Render, Heroku, Railway, VPS)

1. Connectez votre dépôt GitHub contenant ce code à la plateforme d'hébergement.
2. Définissez les variables d'environnement sur la plateforme :
   - `FEDAPAY_SECRET_KEY` = votre clé secrète LIVE ou SANDBOX.
3. La commande de démarrage par défaut est `node server.js` ou `npm start`.
4. Une fois déployé, notez l'URL publique fournie (par exemple `https://techstore-backend.onrender.com`).
5. **Important :** Mettez à jour la variable `BACKEND_URL` dans le fichier `MainActivity.kt` de l'application Android avec votre nouvelle URL publique, puis recompilez l'application.

## Webhooks
N'oubliez pas de configurer l'URL de vos webhooks dans le tableau de bord FedaPay (ex: `https://votre-domaine.com/api/webhook`) pour recevoir les notifications de paiement en temps réel.
