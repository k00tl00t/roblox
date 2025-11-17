# Démarrage Rapide 🚀

Guide pour démarrer le système RPG Agents en **3 minutes** avec Docker.

## Prérequis

- **Node.js 18+** (pour le frontend uniquement)
- **Docker** et **Docker Compose**
- (Optionnel) Clé API OpenRouter pour les agents IA

## 🎯 Architecture

- **Backend** : Tourne dans Docker (PostgreSQL + Node.js + WebSocket)
- **Frontend** : Tourne hors Docker (React + Phaser 3)

## 1️⃣ Configuration des clés API (optionnel)

```bash
# À la racine du projet
cp .env.example .env
```

Éditez `.env` et ajoutez vos clés API :

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENAI_API_KEY=sk-xxxxx  # Optionnel pour RAG
SERP_API_KEY=xxxxx       # Optionnel pour recherche web
```

**Sans clés API** : Le système fonctionnera en mode démo/mock.

## 2️⃣ Démarrer le Backend (Docker)

```bash
# À la racine du projet
docker-compose up -d
```

**C'est tout pour le backend !** 🎉

Docker lance automatiquement :
- ✅ PostgreSQL avec pgvector
- ✅ Backend Node.js avec hot-reload
- ✅ WebSocket server
- ✅ Initialisation de la base de données

**Vérification** :
```bash
# Voir les logs
docker-compose logs -f backend

# Vous devriez voir :
# ✅ Database initialized successfully
# ✅ HTTP Server running on http://localhost:3001
# ✅ WebSocket Server running on ws://localhost:3002
# 🎮 RPG Agents System ready!
```

## 3️⃣ Installer et démarrer le Frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrez **http://localhost:3000** 🎮

## 4️⃣ Utiliser l'application

1. L'interface charge automatiquement le monde "Office RPG"
2. 3 agents sont créés : Alice, Bob et Charlie
3. Cliquez sur **"▶ Start"** pour activer les agents
4. Cliquez sur **"+ Add Agent"** pour créer de nouveaux agents
5. Observez :
   - **Carte 2D** : Les agents bougent toutes les 8-12 secondes
   - **Bulles de dialogue** : Conversations entre agents
   - **Sidebar** : État des agents (cliquez pour détails)
   - **Log Panel** : Historique complet

## 📋 Commandes Utiles

### Avec Make (recommandé)

```bash
make up          # Démarrer backend
make down        # Arrêter backend
make logs        # Voir tous les logs
make restart     # Redémarrer backend
make build       # Rebuild les images Docker
make clean       # Nettoyer volumes et images
make frontend    # Lancer le frontend
```

### Sans Make

```bash
# Démarrer
docker-compose up -d

# Arrêter
docker-compose down

# Voir les logs
docker-compose logs -f

# Rebuild
docker-compose up -d --build

# Nettoyer complètement
docker-compose down -v
```

## 🔧 Développement

### Modifier le code backend

Le code backend a **hot-reload** automatique ! Modifiez les fichiers dans `backend/src/` et le serveur redémarre automatiquement.

```bash
# Voir les logs du backend en temps réel
docker-compose logs -f backend
```

### Modifier le code frontend

Le frontend utilise **Vite** avec hot-reload. Modifiez les fichiers dans `frontend/src/` et la page se recharge automatiquement.

## ❌ Problèmes courants

### Le backend ne démarre pas

```bash
# Voir les logs pour diagnostiquer
docker-compose logs backend

# Redémarrer proprement
docker-compose down
docker-compose up -d
```

### PostgreSQL connection error

```bash
# Attendre que PostgreSQL soit prêt (peut prendre 10-15 secondes)
docker-compose logs postgres

# Réinitialiser la base de données
docker-compose down -v
docker-compose up -d
```

### Les agents ne parlent pas

1. Vérifiez que vous avez cliqué sur **"▶ Start"**
2. Vérifiez les logs : `docker-compose logs -f backend`
3. Vérifiez que `OPENROUTER_API_KEY` est configuré dans `.env`

### Port déjà utilisé

```bash
# Si le port 3001 ou 3002 est occupé
docker-compose down
lsof -ti:3001 | xargs kill  # Linux/Mac
# Ou changez les ports dans docker-compose.yml
```

### Frontend ne se connecte pas au backend

1. Vérifiez que le backend tourne : `http://localhost:3001/health`
2. Vérifiez WebSocket : Les logs doivent montrer "WebSocket connected"
3. Rechargez la page frontend

## 🚀 Mode Production

```bash
# Backend : utiliser Dockerfile (pas Dockerfile.dev)
docker-compose -f docker-compose.prod.yml up -d

# Frontend : build et serve
cd frontend
npm run build
npm run preview
```

## 📚 Aller plus loin

- [README.md](./README.md) - Documentation complète
- [UX_IMPROVEMENTS.md](./UX_IMPROVEMENTS.md) - Guide des fonctionnalités UX
- [blueprint.MD](./blueprint.MD) - Architecture détaillée

## ✨ Workflow Recommandé

```bash
# Terminal 1 : Backend
make up && make logs

# Terminal 2 : Frontend
cd frontend && npm run dev

# Développer, les changements sont automatiquement pris en compte !

# Quand vous avez fini
make down
```

C'est tout ! Bon développement ! 🎉
