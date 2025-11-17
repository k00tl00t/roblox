.PHONY: help up down logs restart build clean frontend backend-logs postgres-logs

help: ## Afficher l'aide
	@echo "Commandes disponibles:"
	@echo "  make up          - Démarrer tous les services (PostgreSQL + Backend)"
	@echo "  make down        - Arrêter tous les services"
	@echo "  make logs        - Voir les logs de tous les services"
	@echo "  make restart     - Redémarrer tous les services"
	@echo "  make build       - Rebuild les images Docker"
	@echo "  make clean       - Nettoyer les volumes et images"
	@echo "  make frontend    - Lancer le frontend (hors Docker)"
	@echo "  make backend-logs - Voir uniquement les logs du backend"
	@echo "  make postgres-logs - Voir uniquement les logs de PostgreSQL"

up: ## Démarrer les services
	docker-compose up -d
	@echo "✅ Backend démarré sur http://localhost:3001"
	@echo "✅ WebSocket sur ws://localhost:3002"
	@echo "✅ PostgreSQL sur localhost:5432"

down: ## Arrêter les services
	docker-compose down

logs: ## Voir les logs
	docker-compose logs -f

restart: ## Redémarrer les services
	docker-compose restart

build: ## Rebuild les images
	docker-compose up -d --build

clean: ## Nettoyer
	docker-compose down -v
	docker system prune -f

frontend: ## Lancer le frontend
	cd frontend && npm run dev

backend-logs: ## Logs du backend
	docker-compose logs -f backend

postgres-logs: ## Logs de PostgreSQL
	docker-compose logs -f postgres
