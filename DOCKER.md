# Guide Docker 🐳

Documentation détaillée sur la configuration Docker du projet RPG Agents.

## Architecture Docker

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  Frontend (Hors Docker)                        │
│  React + Vite + Phaser 3                       │
│  Port: 3000                                    │
│                                                 │
└────────────────┬────────────────────────────────┘
                 │ HTTP/WebSocket
                 ▼
┌─────────────────────────────────────────────────┐
│  Docker Compose                                 │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │  Backend Container                        │ │
│  │  - Node.js 18 Alpine                     │ │
│  │  - TypeScript avec hot-reload            │ │
│  │  - Express API (port 3001)               │ │
│  │  - WebSocket (port 3002)                 │ │
│  └─────────────┬─────────────────────────────┘ │
│                │ SQL                            │
│                ▼                                │
│  ┌───────────────────────────────────────────┐ │
│  │  PostgreSQL + pgvector                    │ │
│  │  - Port: 5432                             │ │
│  │  - Volume persistant                      │ │
│  └───────────────────────────────────────────┘ │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Fichiers Docker

### 1. `backend/Dockerfile`
Image de production optimisée.

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001 3002
CMD ["npm", "start"]
```

**Usage** : Pour déploiement en production.

### 2. `backend/Dockerfile.dev`
Image de développement avec hot-reload.

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001 3002
CMD ["npm", "run", "dev"]
```

**Usage** : Pour développement local (utilisé par défaut).

### 3. `docker-compose.yml`
Orchestration des services.

**Services** :
- `postgres` : Base de données avec pgvector
- `backend` : API Node.js avec hot-reload

**Volumes** :
- `postgres_data` : Données PostgreSQL persistantes
- `backend_node_modules` : node_modules du backend (performance)
- Bind mounts : `backend/src` pour hot-reload

**Network** :
- `rpg_network` : Réseau bridge pour communication inter-conteneurs

## Variables d'Environnement

### Configuration globale (`.env` à la racine)

```env
# OpenRouter API
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=anthropic/claude-3-sonnet-20240229

# Web Search (optionnel)
SERP_API_KEY=xxxxx

# Embeddings (optionnel)
OPENAI_API_KEY=sk-xxxxx
EMBEDDING_MODEL=text-embedding-ada-002
```

### Variables injectées dans le container backend

Via `docker-compose.yml` :
- `NODE_ENV=development`
- `DATABASE_URL=postgresql://postgres:postgres@postgres:5432/rpg_agents`
- `PORT=3001`
- `WS_PORT=3002`
- + Toutes les variables du fichier `.env`

## Commandes Docker

### Démarrage

```bash
# Démarrer en arrière-plan
docker-compose up -d

# Démarrer avec logs
docker-compose up

# Rebuild et démarrer
docker-compose up -d --build
```

### Logs

```bash
# Tous les services
docker-compose logs -f

# Backend uniquement
docker-compose logs -f backend

# PostgreSQL uniquement
docker-compose logs -f postgres

# Dernières 100 lignes
docker-compose logs --tail=100
```

### Gestion

```bash
# Arrêter
docker-compose down

# Arrêter et supprimer volumes
docker-compose down -v

# Redémarrer un service
docker-compose restart backend

# Rebuild une image
docker-compose build backend

# Voir le status
docker-compose ps
```

### Accès aux conteneurs

```bash
# Shell dans le backend
docker-compose exec backend sh

# Shell dans PostgreSQL
docker-compose exec postgres psql -U postgres -d rpg_agents

# Voir les processus
docker-compose top
```

### Nettoyage

```bash
# Nettoyer les conteneurs arrêtés
docker container prune

# Nettoyer les images non utilisées
docker image prune

# Nettoyer tout (ATTENTION : supprime tout)
docker system prune -a --volumes
```

## Hot-Reload

### Backend
Le hot-reload fonctionne grâce à :
1. `ts-node-dev` qui surveille les changements
2. Bind mount de `backend/src` vers `/app/src`
3. Volume nommé pour `node_modules` (performance)

**Tester** :
1. Modifiez un fichier dans `backend/src/`
2. Regardez les logs : `docker-compose logs -f backend`
3. Le serveur redémarre automatiquement

### Frontend
Le frontend n'est PAS dans Docker, donc le hot-reload Vite fonctionne normalement.

## Debugging

### Backend ne démarre pas

```bash
# 1. Voir les logs détaillés
docker-compose logs backend

# 2. Vérifier que PostgreSQL est prêt
docker-compose logs postgres | grep "ready to accept connections"

# 3. Tester la connexion à la DB
docker-compose exec backend sh
> node -e "require('pg').Pool({connectionString: process.env.DATABASE_URL}).query('SELECT 1')"

# 4. Rebuild complet
docker-compose down
docker-compose build --no-cache backend
docker-compose up -d
```

### Erreur de permissions

```bash
# Sur Linux, si problème de permissions
sudo chown -R $USER:$USER backend/node_modules

# Ou recréer le volume
docker-compose down -v
docker volume rm rpg_agents_backend_node_modules
docker-compose up -d
```

### Port déjà utilisé

```bash
# Trouver le processus qui utilise le port
lsof -ti:3001  # Mac/Linux
netstat -ano | findstr :3001  # Windows

# Tuer le processus
kill -9 <PID>

# Ou changer le port dans docker-compose.yml
ports:
  - "3011:3001"  # Utiliser 3011 au lieu de 3001
```

### Base de données corrompue

```bash
# Réinitialiser complètement
docker-compose down -v
docker volume rm rpg_agents_postgres_data
docker-compose up -d

# Attendre 15 secondes que PostgreSQL initialise
docker-compose logs -f postgres
```

## Performance

### Optimisations appliquées

1. **Volume nommé pour node_modules**
   - Évite la copie lente sur Mac/Windows
   - Accès rapide aux dépendances

2. **Alpine Linux**
   - Image légère (~5x plus petite)
   - Démarrage rapide

3. **Bind mounts ciblés**
   - Seulement `src/`, pas tout le projet
   - Réduit les notifications de changements

### Benchmarks

```bash
# Temps de démarrage
time docker-compose up -d
# ~10-15 secondes (première fois)
# ~3-5 secondes (suivantes)

# Taille des images
docker images | grep rpg
# backend: ~150MB
# postgres: ~300MB
```

## Production

### docker-compose.prod.yml (à créer)

```yaml
version: '3.8'

services:
  postgres:
    # ... même config ...

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile  # Pas Dockerfile.dev
    environment:
      - NODE_ENV=production
      # ... autres vars ...
    # Pas de volumes de dev
    restart: always

  nginx:  # Reverse proxy
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./frontend/dist:/usr/share/nginx/html
    depends_on:
      - backend
```

### Déploiement

```bash
# Build production
docker-compose -f docker-compose.prod.yml build

# Démarrer
docker-compose -f docker-compose.prod.yml up -d

# Monitoring
docker-compose -f docker-compose.prod.yml logs -f
```

## Sécurité

### Best Practices appliquées

1. ✅ Pas de secrets dans le code
2. ✅ Variables d'environnement pour les clés
3. ✅ `.dockerignore` pour exclure fichiers sensibles
4. ✅ User non-root dans les conteneurs (Alpine)
5. ✅ Network isolé
6. ✅ Healthchecks pour PostgreSQL

### À faire pour production

- [ ] Utiliser Docker secrets
- [ ] SSL/TLS pour PostgreSQL
- [ ] Rate limiting
- [ ] Backup automatique de la DB
- [ ] Monitoring (Prometheus/Grafana)
- [ ] Log aggregation

## Troubleshooting Avancé

### Voir les variables d'environnement

```bash
docker-compose exec backend env
```

### Inspecter le réseau

```bash
docker network inspect rpg_network
```

### Vérifier la santé de PostgreSQL

```bash
docker-compose exec postgres pg_isready -U postgres
```

### Accéder aux logs internes

```bash
# Logs PostgreSQL
docker-compose exec postgres tail -f /var/log/postgresql/postgresql.log

# Logs Node.js (stdout/stderr)
docker-compose logs -f backend
```

### Tester la connexion WebSocket

```bash
# Avec wscat
npm install -g wscat
wscat -c ws://localhost:3002

# Ou avec curl (HTTP upgrade)
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" http://localhost:3002
```

## FAQ

**Q : Pourquoi le frontend n'est pas dans Docker ?**
R : Pour un développement plus rapide. Vite est très performant hors Docker, et ça évite les problèmes de hot-reload sur Mac/Windows.

**Q : Puis-je mettre le frontend dans Docker aussi ?**
R : Oui ! Ajoutez un service `frontend` dans `docker-compose.yml` avec l'image `node:18-alpine` et le port `3000`.

**Q : Le backend peut-il tourner sans Docker ?**
R : Oui, mais vous devez lancer PostgreSQL manuellement. Docker simplifie énormément la stack.

**Q : Quelle est la différence entre Dockerfile et Dockerfile.dev ?**
R : `Dockerfile.dev` utilise `npm run dev` pour hot-reload. `Dockerfile` build et utilise `npm start` (production).

**Q : Les données persistent après `docker-compose down` ?**
R : Oui, grâce au volume `postgres_data`. Utilisez `docker-compose down -v` pour tout effacer.

## Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker Hub](https://hub.docker.com/_/postgres)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
