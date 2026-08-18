# 🚀 GUIDE DE DÉMARRAGE RAPIDE

## Installation en 5 minutes

### 1. Installer les dépendances
```bash
npm install
```

### 2. Créer la configuration
```bash
copy .env.example .env
```

⚠️ **Éditer `.env`** et changer `JWT_SECRET` par une clé sécurisée:
```
JWT_SECRET=une-clé-secrète-très-complexe-et-aléatoire
```

### 3. Créer le dossier uploads
```bash
mkdir uploads
```

### 4. Lancer le serveur
```bash
npm start
```

✅ Le serveur démarre sur **http://localhost:3000**

---

## Accès au site

### Portfolio (Page d'accueil)
➜ http://localhost:3000

### Interface d'admin
➜ http://localhost:3000/admin.html

### Première connexion
1. Cliquez sur **"Pas de compte? Créer un compte"**
2. Remplissez vos identifiants
3. Accédez au tableau de bord

---

## Ajouter un projet

1. Dans le tableau de bord, cliquez **"+ AJOUTER PROJET"**
2. Remplissez:
   - **Titre** (obligatoire)
   - **Description** (optionnel)
   - **Catégorie**: 3D, Musique, ou Sound Design
   - **Image** (optionnel, pour les projets 3D)
   - **Fichier audio** (optionnel, pour les musiques/sons)
3. Cliquez **"AJOUTER"**

Le projet apparaît immédiatement sur la page publique! 🎉

---

## Fichiers importants

| Fichier | Utilité |
|---------|---------|
| `server.js` | Backend Node.js/Express |
| `index.html` | Portfolio public |
| `admin.html` | Interface d'administration |
| `portfolio.db` | Base de données SQLite (créée auto) |
| `uploads/` | Stockage des fichiers |

---

## Commandes utiles

```bash
# Démarrage
npm start

# Développement avec auto-reload
npm run dev

# Installer une dépendance
npm install nom-du-package

# Nettoyer la base de données
rm portfolio.db
```

---

## Dépannage

**Erreur: "Cannot find module 'sqlite3'"**
```bash
npm install sqlite3
```

**Erreur: "Port already in use"**
Changer le port dans `.env` ou tuer le processus:
```bash
# Sur Windows
netstat -ano | findstr :3000

# Tuer le processus
taskkill /PID <PID> /F
```

**La base de données est corrompue**
```bash
rm portfolio.db
npm start  # Elle se recréera automatiquement
```

---

## Prochaine étape: Déploiement

Consulte le **README.md** pour les instructions de déploiement sur:
- ✅ Heroku (gratuit)
- ✅ DigitalOcean / VPS
- ✅ Vercel (avec limitations)

---

**Questions?** Contacter: heidileboeuf@gmail.com
