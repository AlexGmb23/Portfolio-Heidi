# Portfolio Heidi Leboeuf — Full-Stack Version

Un portfolio dynamique avec gestion complète des projets depuis une interface d'administration sécurisée.

## 🚀 Fonctionnalités

- **Authentification sécurisée** — Création de compte et connexion
- **Gestion des projets** — Ajouter, éditer, supprimer des projets
- **Upload de fichiers** — Images et fichiers audio stockés en base de données
- **3 catégories** — 3D, Compositions Musicales, Sound Design
- **Lecteur audio centralisé** — Pour les projets musique/sound design
- **Responsive Design** — Adapté à tous les appareils

## 📋 Installation

### Prérequis
- Node.js 14+ 
- NPM ou Yarn

### Setup local

1. **Installer les dépendances**
```bash
npm install
```

2. **Créer le fichier .env**
```bash
cp .env.example .env
```

Éditer `.env` et modifier `JWT_SECRET` avec une clé unique:
```
PORT=3000
JWT_SECRET=votre-clé-secrète-très-sécurisée
NODE_ENV=development
```

3. **Créer le dossier uploads**
```bash
mkdir uploads
```

4. **Lancer le serveur**
```bash
npm start
```

Le serveur démarre sur `http://localhost:3000`

## 🔧 Utilisation

### Public Portfolio
Accédez au portfolio à: `http://localhost:3000`

### Admin Dashboard
Accédez à l'interface d'administration: `http://localhost:3000/admin.html`

**Première connexion:**
1. Cliquez sur "Pas de compte? Créer un compte"
2. Créez votre profil (nom d'utilisateur, email, mot de passe)
3. Vous êtes maintenant connecté au tableau de bord

### Gestion des projets
- **Ajouter**: Cliquez sur "+ AJOUTER PROJET"
- **Éditer**: Cliquez sur "Éditer" sur une carte projet
- **Supprimer**: Cliquez sur "Supprimer" (confirmation requise)

Chaque projet peut avoir:
- Titre
- Description
- Catégorie (3D, Musique, Sound Design)
- Image (JPG, PNG, WebP)
- Fichier audio (MP3, WAV) — optionnel pour 3D

## 📦 Structure du projet

```
portfolio_heidi/
├── server.js                 # Backend Express
├── admin.html               # Interface d'administration
├── admin.css                # Styles de l'admin
├── admin.js                 # JavaScript de l'admin
├── index.html               # Portfolio public
├── index.css                # Styles du portfolio
├── script.js                # JavaScript du portfolio
├── package.json             # Dépendances Node.js
├── .env.example             # Exemple de configuration
└── uploads/                 # Fichiers uploadés (images/audio)
```

## 🌐 Déploiement en Production

### Option 1: Heroku

```bash
# Créer l'app Heroku
heroku create votre-app-name

# Définir les variables d'environnement
heroku config:set JWT_SECRET="votre-clé-très-sécurisée"
heroku config:set NODE_ENV="production"

# Déployer
git push heroku main
```

### Option 2: DigitalOcean/VPS

1. **SSH sur votre serveur**
```bash
ssh root@your-server-ip
```

2. **Installer Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Cloner le projet**
```bash
git clone https://github.com/votre-repo.git
cd portfolio_heidi
npm install
```

4. **Configurer avec PM2**
```bash
npm install -g pm2
pm2 start server.js --name "portfolio"
pm2 startup
pm2 save
```

5. **Configurer Nginx (reverse proxy)**
```nginx
server {
    listen 80;
    server_name votre-domaine.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

6. **SSL avec Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d votre-domaine.com
```

### Option 3: Vercel (avec modifications)

Note: Vercel a des limitations sur les uploads de fichiers. Pour une utilisation complète, préférez Heroku ou un VPS.

## 🔐 Sécurité

### Recommandations pour la production

1. **Changer la clé secrète JWT**
   - Générer une clé complexe avec `openssl rand -base64 32`
   - La placer dans `.env` sous `JWT_SECRET`

2. **Utiliser HTTPS**
   - Obligatoire pour transmettre les données sensibles
   - Certificat SSL gratuit via Let's Encrypt

3. **Backup régulier de la base de données**
   ```bash
   # Sauvegarder portfolio.db
   cp portfolio.db portfolio.db.backup
   ```

4. **Protéger le dossier uploads**
   - Limiter l'accès aux fichiers uploadés
   - Valider les types de fichiers (déjà implémenté)

5. **Mettre à jour les dépendances**
   ```bash
   npm update
   npm audit fix
   ```

## 🐛 Dépannage

### Erreur: "Cannot find module 'sqlite3'"
```bash
npm install sqlite3
```

### Erreur: "EADDRINUSE: address already in use :::3000"
Port 3000 déjà utilisé. Changer le port dans `.env`:
```
PORT=3001
```

### Les fichiers uploadés ne s'affichent pas
Vérifier que le dossier `uploads` existe et que Node.js a les permissions d'accès.

### Base de données corrompue
Supprimer `portfolio.db` et redémarrer le serveur (il sera recréé automatiquement).

## 📝 API Endpoints

### Authentification
- `POST /api/auth/register` — Créer un compte
- `POST /api/auth/login` — Se connecter

### Projets
- `GET /api/projects` — Récupérer tous les projets publics
- `GET /api/projects/user/:userId` — Récupérer les projets de l'utilisateur
- `POST /api/projects` — Créer un projet (nécessite auth)
- `PUT /api/projects/:id` — Éditer un projet (nécessite auth)
- `DELETE /api/projects/:id` — Supprimer un projet (nécessite auth)

## 📄 Licence

Ce projet est personnel. Tous les contenus (images, musiques) appartiennent à Heidi Leboeuf.

## 💬 Support

Pour toute question, contactez: heidileboeuf@gmail.com
