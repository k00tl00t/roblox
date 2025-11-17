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
- Node.js 18+
- Docker et Docker Compose
- Clés API (optionnelles pour MVP) :
  - OpenRouter API key
  - OpenAI API key (pour embeddings)
  - SerpAPI key (pour recherche web)

### Étape 1 : Cloner et installer

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Éditer .env avec vos clés API

# Frontend
cd ../frontend
npm install
```

### Étape 2 : Démarrer PostgreSQL

```bash
# À la racine du projet
docker-compose up -d
```

Attendez que PostgreSQL soit prêt (environ 10 secondes).

### Étape 3 : Démarrer le backend

```bash
cd backend
npm run dev
```

Le backend démarre sur :
- HTTP API: http://localhost:3001
- WebSocket: ws://localhost:3002

La base de données est initialisée automatiquement au démarrage.

### Étape 4 : Démarrer le frontend

```bash
cd frontend
npm run dev
```

Le frontend démarre sur : http://localhost:3000

## Configuration

### Variables d'environnement (backend/.env)

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rpg_agents

# OpenRouter (requis pour les agents IA)
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=anthropic/claude-3-sonnet-20240229

# Web Search (optionnel, utilise mock par défaut)
SERP_API_KEY=your_serpapi_key_here

# Embeddings (optionnel, RAG fonctionne sans)
OPENAI_API_KEY=your_openai_key_here
EMBEDDING_MODEL=text-embedding-ada-002

# Server
PORT=3001
WS_PORT=3002
```

## Utilisation

1. **Ouvrir l'interface** : http://localhost:3000

2. **Au premier lancement** :
   - Un monde "Office RPG" est créé automatiquement
   - 3 agents sont créés :
     - Alice (researcher)
     - Bob (developer)
     - Charlie (strategist)

3. **Démarrer les agents** :
   - Cliquer sur "Start Agents"
   - Les agents commencent à interagir toutes les 5 secondes

4. **Observer** :
   - Carte 2D : Voir les agents et leurs bulles de dialogue
   - Sidebar : État des agents (énergie, statut)
   - Log Panel : Historique des conversations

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
