.PHONY: help docker-up docker-down docker-logs backend frontend dev build lint seed-demo-products

help:
	@echo "Available targets:"
	@echo "  make docker-up          Start PostgreSQL"
	@echo "  make docker-down        Stop PostgreSQL"
	@echo "  make docker-logs        Follow PostgreSQL logs"
	@echo "  make backend            Start the backend in watch mode"
	@echo "  make frontend           Start the frontend development server"
	@echo "  make dev                Start PostgreSQL, backend, and frontend"
	@echo "  make build              Build backend and frontend"
	@echo "  make lint               Lint backend and frontend"
	@echo "  make seed-demo-products Insert 20 demo products"

docker-up:
	docker compose --env-file .env -f backend/docker-compose.yml up -d

docker-down:
	docker compose --env-file .env -f backend/docker-compose.yml down

docker-logs:
	docker compose --env-file .env -f backend/docker-compose.yml logs -f

backend:
	cd backend && npm run start:dev

frontend:
	cd frontend && npm run dev

dev: docker-up
	@trap 'kill 0' INT TERM EXIT; \
	(cd backend && npm run start:dev) & \
	(cd frontend && npm run dev) & \
	wait

build:
	cd backend && npm run build
	cd frontend && npm run build

lint:
	cd backend && npm run lint
	cd frontend && npm run lint

seed-demo-products:
	docker compose --env-file .env -f backend/docker-compose.yml exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"' < backend/scripts/seed-demo-products.sql
