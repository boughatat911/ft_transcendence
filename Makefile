.PHONY: up down logs ps psql tools reset

up:
	docker compose up -d

build:
	docker compose build

down:
	docker compose down

logs:
	docker compose logs -f postgres

ps:
	docker compose ps

psql:
	docker compose exec postgres sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

tools:
	docker compose --profile tools up -d

reset:
	docker compose down -v

re : down build up
