.DEFAULT_GOAL := help

ENV_FILE ?= .env
export ENV_FILE := $(abspath $(ENV_FILE))
COMPOSE := docker compose --env-file "$(ENV_FILE)" -f docker-compose.yml -f docker-compose.security.yml

.PHONY: help config up down logs ps psql \
	docker-up docker-down docker-logs \
	backend frontend dev build lint seed-demo-products reset re build-local \
	backup backup-list restore env-check

help:
	@echo "make config              Validate Docker Compose configuration"
	@echo "make up                  Build and start Docker services"
	@echo "make down                Stop Docker services"
	@echo "make logs                Follow Docker service logs"
	@echo "make ps                  Show Docker service status"
	@echo "make psql                Open PostgreSQL"
	@echo "make docker-up           Start PostgreSQL only"
	@echo "make docker-logs         Follow PostgreSQL logs"
	@echo "make backend             Start backend locally in watch mode"
	@echo "make frontend            Start frontend locally"
	@echo "make dev                 Start PostgreSQL and both local servers"
	@echo "make build               Build Docker images"
	@echo "make lint                Lint backend and frontend"
	@echo "make seed-demo-products  Add demo products"
	@echo "make backup              Run a database backup now"
	@echo "make backup-list         List existing backups"
	@echo "make restore F=<file>    Restore from a backup file"

config:	env-check
	$(COMPOSE) config --quiet

up:	 env-check
	$(COMPOSE) up -d --build

env-check:
	@test -f .env || (echo 'Missing .env: cp .env.example .env and fill it' && exit 1)
	@test -f .env.backend || (cp .env.backend.example .env.backend && echo 'Created .env.backend from .env.backend.example')

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

psql:
	$(COMPOSE) exec postgres sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

docker-up:
	$(COMPOSE) up -d postgres

docker-down: down

docker-logs:
	$(COMPOSE) logs -f postgres

backend:
	cd backend && npm run start:dev

frontend:
	cd frontend && npm run dev

dev: docker-up
	$(MAKE) -j2 backend frontend

build:
	$(COMPOSE) build

build-local:
	cd backend && npm run build
	cd frontend && npm run build

lint:
	cd backend && npm run lint
	cd frontend && npm run lint

seed-demo-products:
	$(COMPOSE) exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"' < backend/scripts/seed-demo-products.sql
# Explicitly destructive: removes database volumes only when requested.
reset:
	$(COMPOSE) down -v

re:
	$(MAKE) down
	$(MAKE) build
	$(MAKE) up

backup:
	$(COMPOSE) exec pg-backup /scripts/backup.sh

backup-list:
	$(COMPOSE) exec pg-backup ls -lh /backups/

restore:
	$(COMPOSE) exec pg-backup /scripts/restore.sh /backups/$(F)
