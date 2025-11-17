#!/bin/bash

# Script de démarrage rapide RPG Agents
# Usage: ./start.sh

set -e

echo "🎮 RPG Agents - Démarrage rapide"
echo "================================"
echo ""

# Vérifier si Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé"
    echo "   Installez Docker depuis https://www.docker.com/get-started"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé"
    exit 1
fi

# Vérifier si .env existe
if [ ! -f .env ]; then
    echo "📝 Création du fichier .env..."
    cp .env.example .env
    echo "⚠️  N'oubliez pas de configurer vos clés API dans .env"
    echo ""
fi

# Démarrer le backend
echo "🐳 Démarrage du backend (Docker)..."
docker-compose up -d

echo ""
echo "⏳ Attente du démarrage des services..."
sleep 5

# Vérifier si les services sont démarrés
if docker-compose ps | grep -q "Up"; then
    echo "✅ Backend démarré avec succès !"
    echo ""
    echo "📊 Status des services:"
    docker-compose ps
    echo ""
    echo "🌐 URLs disponibles:"
    echo "   - API Backend: http://localhost:3001"
    echo "   - WebSocket: ws://localhost:3002"
    echo "   - PostgreSQL: localhost:5432"
    echo ""
    echo "📋 Prochaines étapes:"
    echo "   1. cd frontend"
    echo "   2. npm install (si pas encore fait)"
    echo "   3. npm run dev"
    echo "   4. Ouvrir http://localhost:3000"
    echo ""
    echo "📝 Commandes utiles:"
    echo "   - Voir les logs: docker-compose logs -f"
    echo "   - Arrêter: docker-compose down"
    echo "   - Restart: docker-compose restart"
    echo ""
else
    echo "❌ Erreur lors du démarrage"
    echo "Voir les logs: docker-compose logs"
    exit 1
fi
