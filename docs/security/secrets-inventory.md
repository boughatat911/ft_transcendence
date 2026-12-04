# Secrets
| Name | Used in | Gives access to |
|----|----|----|
|POSTGRES_PASSWORD	| {backend/src/config/database.config.ts, docker-compose.yml, backend/scripts/migrate.mjs} | database |
|JWT_SECRET|{backend/src/users/Guards/auth-role.guards.ts,backend/src/users/Guards/auth.guards.ts,backend/src/users/users.module.ts}|user session |
|SMTP_PASSWORD		| backend/src/mail/mail.module.ts | mail account |
|GROQ_API_KEY		| backend/src/ai/ai.service.ts | AI service |

# config 
- POSTGRES_USER 
- POSTGRES_DB
- DB_PORT
- JWT_EXPIRE_IN
- DOMAIN
- CLIENT_DOMAIN
- SMTP_HOST
- SMTP_PORT
- SMTP_USERNAME

# to check later
- OAuth secrets (42, Google)
- .github/workflows/discord.yml

# findings
- Finding 1: the tests read DB_PASSWORD, but .env only defines POSTGRES_PASSWORD, so the tests get undefined and can't connect to the database.
- Finding 2: the db config synchronize: true which let TypeORM changes in tables by itself, if you change a table entity, you don't find the old on restart


