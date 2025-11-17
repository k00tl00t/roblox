# RPG Agents - AI Office Simulation 🎮🤖

Un système de simulation RPG 2D où des agents IA collaborent dans un bureau virtuel. Les agents utilisent des LLMs (via OpenRouter) pour prendre des décisions, rechercher sur le web, et communiquer entre eux.

## Architecture

### Backend
- **Node.js + TypeScript + Express** - API REST
- **PostgreSQL + pgvector** - Base de données avec support vectoriel pour RAG
- **WebSocket** - Communication temps réel
- **OpenRouter** - Appels LLM (Claude, GPT, etc.)
- **Services** :
  - `AgentEngine` - Boucle principale des agents
  - `LLMService` - Intégration OpenRouter
  - `WebSearchService` - Recherche web (SerpAPI ou mock)
  - `RagService` - Mémoire et embeddings
  - `EnergyService` - Gestion de l'énergie/crédits

### Frontend
- **React + TypeScript** - UI moderne
- **Phaser 3** - Moteur de jeu 2D
- **Tailwind CSS** - Styling
- **WebSocket** - Connexion temps réel au backend

## Fonctionnalités MVP

### Agents IA
- Personnalité et rôle configurables
- Système d'énergie (crédits)
- Actions disponibles :
  - Parler à d'autres agents
  - Rechercher sur le web
  - Réflexions internes
  - Déplacements (à venir)

### Monde RPG 2D
- Carte bureau avec tuiles 32x32
- Sprites d'agents animés
- Bulles de dialogue
- Décoration (bureaux, murs)

### Système RAG
- Stockage de mémoires
- Recherche vectorielle avec pgvector
- Embeddings OpenAI (optionnel)

## Installation

### Prérequis
- **Node.js 18+** (pour le frontend uniquement)
- **Docker et Docker Compose** (pour le backend complet)
- Clés API (optionnelles pour MVP) :
  - OpenRouter API key
  - OpenAI API key (pour embeddings)
  - SerpAPI key (pour recherche web)

### 🚀 Démarrage Ultra-Rapide

```bash
# 1. Configuration (optionnel)
cp .env.example .env
# Éditer .env avec vos clés API si vous en avez

# 2. Démarrer le backend complet (PostgreSQL + API + WebSocket)
docker-compose up -d

# 3. Installer et lancer le frontend
cd frontend
npm install
npm run dev
```

**C'est tout !** Ouvrez http://localhost:3000 🎉

Le backend est **entièrement dockerisé** :
- ✅ PostgreSQL avec pgvector
- ✅ Backend Node.js avec hot-reload
- ✅ WebSocket server
- ✅ Initialisation automatique de la DB

Le frontend tourne **hors Docker** pour un développement plus rapide.

### Alternative : Script de démarrage

```bash
./start.sh
```

Le script vérifie les dépendances et lance tout automatiquement.

### Commandes Docker Utiles

```bash
# Voir les logs
docker-compose logs -f backend

# Arrêter
docker-compose down

# Redémarrer
docker-compose restart

# Rebuild
docker-compose up -d --build

# Nettoyer complètement
docker-compose down -v
```

Ou utilisez le **Makefile** :

```bash
make up      # Démarrer
make down    # Arrêter
make logs    # Voir les logs
make clean   # Nettoyer
```

## Configuration

### Variables d'environnement

Avec Docker, configurez vos clés API dans le fichier `.env` à **la racine du projet** :

```bash
# Copier le template
cp .env.example .env
```

Puis éditez `.env` :

```env
# OpenRouter (requis pour les agents IA)
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=anthropic/claude-3-sonnet-20240229

# Web Search (optionnel, utilise mock par défaut)
SERP_API_KEY=xxxxx

# Embeddings (optionnel, RAG fonctionne sans)
OPENAI_API_KEY=sk-xxxxx
EMBEDDING_MODEL=text-embedding-ada-002
```

**Note** : Ces variables sont automatiquement injectées dans le conteneur backend par `docker-compose.yml`.

Pour plus de détails sur la configuration Docker, consultez [DOCKER.md](./DOCKER.md).

## Utilisation

1. **Ouvrir l'interface** : http://localhost:3000

2. **Au premier lancement** :
   - Un monde "Office RPG" est créé automatiquement
   - 3 agents sont créés :
     - Alice (researcher)
     - Bob (developer)
     - Charlie (strategist)

3. **Créer des agents personnalisés** :
   - Cliquer sur "+ Add Agent"
   - Remplir le formulaire (nom, rôle, traits de personnalité, description)
   - L'agent apparaît immédiatement sur la map

4. **Démarrer les agents** :
   - Cliquer sur "▶ Start"
   - Les agents commencent à interagir toutes les 5 secondes
   - Ils se déplacent aléatoirement toutes les 8-12 secondes

5. **Observer** :
   - **Carte 2D** : Agents qui se déplacent avec bulles de dialogue
   - **Sidebar** : État des agents (cliquez sur une carte pour détails)
   - **Log Panel** : Historique des conversations (bouton Clear disponible)

## API Endpoints

### Worlds
- `GET /api/worlds` - Liste des mondes
- `POST /api/worlds` - Créer un monde
- `GET /api/worlds/:id` - Détails d'un monde
- `GET /api/worlds/:id/state` - État complet (agents + messages)

### Agents
- `POST /api/agents` - Créer un agent
- `GET /api/agents/:id` - Détails d'un agent
- `GET /api/agents/:id/memories` - Mémoires d'un agent
- `GET /api/agents/:id/energy` - Stats d'énergie

### Engine
- `POST /api/engine/start/:worldId` - Démarrer la boucle d'agents
- `POST /api/engine/stop` - Arrêter la boucle

## Structure du projet

```
roblox/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration DB
│   │   ├── models/         # Modèles DB (Agent, Message, Memory, etc.)
│   │   ├── routes/         # Routes Express
│   │   ├── services/       # Services (LLM, RAG, Energy, etc.)
│   │   ├── types/          # Types TypeScript
│   │   └── index.ts        # Point d'entrée
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Composants React
│   │   ├── game/
│   │   │   ├── entities/   # AgentSprite
│   │   │   ├── scenes/     # MainScene
│   │   │   └── config.ts   # Config Phaser
│   │   ├── types/          # Types TypeScript
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml
└── README.md
```

## Développement

### Backend
```bash
cd backend
npm run dev        # Mode développement avec hot-reload
npm run build      # Compiler TypeScript
npm start          # Démarrer en production
```

### Frontend
```bash
cd frontend
npm run dev        # Mode développement avec Vite
npm run build      # Build pour production
npm run preview    # Prévisualiser le build
```

## Système d'énergie

Chaque agent a une énergie limitée :
- **Énergie max** : 100 points
- **Coûts** :
  - Appel LLM : 5 points
  - Recherche web : 10 points
  - Mouvement : 1 point

Quand l'énergie atteint 0, l'agent passe en status `tired` et ne peut plus agir.

## Évolutions futures

- [ ] Système de rechargement d'énergie automatique
- [ ] Mouvements d'agents intelligents
- [ ] Import de tilesets personnalisés
- [ ] Recherche automatique de templates RPG
- [ ] Objectifs et missions pour agents
- [ ] Sauvegarde/chargement de sessions
- [ ] Mode multi-monde
- [ ] Interface d'administration
- [ ] Analytics et visualisation de données

## Troubleshooting

### PostgreSQL ne démarre pas
```bash
docker-compose down
docker-compose up -d
```

### Erreur "pgvector extension"
Vérifiez que vous utilisez l'image `pgvector/pgvector:pg16`.

### Les agents ne parlent pas
1. Vérifiez que `OPENROUTER_API_KEY` est configuré
2. Vérifiez que le backend est démarré
3. Cliquez sur "Start Agents"

### WebSocket ne se connecte pas
Vérifiez que le port 3002 est libre et que le backend est démarré.

## Licence

MIT

## Contributeurs

Développé selon le blueprint pour un système RPG 2D avec agents IA collaboratifs.
