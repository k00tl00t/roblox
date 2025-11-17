# Démarrage Rapide 🚀

Guide pour démarrer le système RPG Agents en 5 minutes.

## Prérequis

- Node.js 18+ installé
- Docker installé
- (Optionnel) Clé API OpenRouter pour les agents IA

## 1. Installation des dépendances

```bash
# Backend
cd backend
npm install

# Frontend (dans un nouveau terminal)
cd frontend
npm install
```

## 2. Configuration (optionnel)

Si vous avez une clé OpenRouter, éditez `backend/.env` :

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxx
```

Sans clé API, le système fonctionnera en mode démo/mock.

## 3. Démarrer la base de données

```bash
# À la racine du projet
docker-compose up -d
```

Attendez 10 secondes que PostgreSQL soit prêt.

## 4. Démarrer le backend

```bash
cd backend
npm run dev
```

Vous devriez voir :
```
✅ Database initialized successfully
✅ HTTP Server running on http://localhost:3001
✅ WebSocket Server running on ws://localhost:3002
🎮 RPG Agents System ready!
```

## 5. Démarrer le frontend

Dans un nouveau terminal :

```bash
cd frontend
npm run dev
```

Ouvrez http://localhost:3000

## 6. Utiliser l'application

1. L'interface charge automatiquement le monde "Office RPG"
2. 3 agents sont créés : Alice, Bob et Charlie
3. Cliquez sur **"Start Agents"** pour les activer
4. Observez :
   - **Carte 2D** : Les agents se déplacent et affichent des bulles de dialogue
   - **Sidebar** : État des agents (énergie, rôle, personnalité)
   - **Log Panel** : Historique des conversations

## C'est tout ! 🎉

Le système est opérationnel. Les agents interagissent toutes les 5 secondes.

## Commandes utiles

```bash
# Arrêter la base de données
docker-compose down

# Voir les logs du backend
cd backend && npm run dev

# Rebuild le frontend
cd frontend && npm run build

# Réinitialiser la base de données
docker-compose down -v
docker-compose up -d
```

## Problèmes courants

**Les agents ne parlent pas ?**
- Vérifiez que vous avez cliqué sur "Start Agents"
- Vérifiez les logs du backend

**Erreur de connexion WebSocket ?**
- Vérifiez que le backend tourne sur le port 3002
- Rechargez la page frontend

**PostgreSQL ne démarre pas ?**
```bash
docker-compose down
docker-compose up -d
```

Pour plus de détails, consultez [README.md](./README.md).
