# Vault — how SellerFlow keeps its secrets

The backend does **not** read its secrets from `.env` anymore. At startup it logs in to
**HashiCorp Vault** and reads them from there. `.env` is only used **once**, to fill Vault the first time.

---

## 1. Quick start

```bash
cp .env.example .env                    # fill in all values (settings + secrets)
cp .env.backend.example .env.backend    # fill in the settings only (no secrets)
make up
```

`make up` starts everything, Vault included (`Makefile:5` uses both compose files).
Nothing else to do: certificates, init, unseal and secrets are automatic.

---

## 2. What happens at `make up` (in order)

| # | Service | Does | File |
|---|---|---|---|
| 1 | `vault-certs` | creates the HTTPS certificate if missing, then exits | `vault/scripts/gen-certs.sh` |
| 2 | `vault` | the safe (Vault server, HTTPS on 8200, internal network only) | `vault/config/vault.hcl` |
| 3 | `vault-init` | init (first time) → unseal → store the 8 secrets → policy → audit log → AppRole → revoke the root token, then exits | `vault/scripts/init.sh` |
| 4 | `backend` | waits for `vault-init`, logs in with AppRole, loads the 8 secrets, then starts NestJS | `backend/src/config/vault.loader.ts`, `backend/src/main.ts` |

Expected logs:
- `vault-init`: `8 secrets stored`, `approle created`, `root token revoked`
- `backend`: `Vault: 8 secrets loaded`

---

## 3. The 8 secrets (Vault path `secret/sellerflow/<drawer>`)

| Drawer | Key | Used by |
|---|---|---|
| `postgres` | `POSTGRES_PASSWORD` | `backend/src/config/database.config.ts` |
| `jwt` | `JWT_SECRET` | `backend/src/users/users.module.ts`, auth guards |
| `session` | `SESSION_SECRET` | `backend/src/main.ts` |
| `google` | `CLIENT_SECRET` | `backend/src/users/googleAuth/google.strategy.ts` |
| `smtp` | `SMTP_PASSWORD` | `backend/src/mail/mail.module.ts` |
| `groq` | `GROQ_API_KEY` | `backend/src/ai/ai.service.ts` |
| `cloudinary` | `CLOUDINARY_API_SECRET` | `backend/src/users/cloudinary/cloudinary.service.ts` |
| `superadmin` | `SUPER_ADMIN_PASSWORD` | `backend/src/super-admin/super-admin-seeder/super-admin-seeder.service.ts` |

Everything else (users, hosts, ports, domains, `CLIENT_ID`, cloud name, `CLOUDINARY_API_KEY`…) is a
**setting**, not a secret: it goes in `.env.backend`.

---

## 4. How the backend gets its secrets

```
main.ts:12  await loadVaultSecrets()
  ├─ VAULT_ADDR set?            (docker-compose.security.yml)
  ├─ read role_id + secret_id   (/vault/approle, read-only volume)
  ├─ POST /v1/auth/approle/login           → token (1h, policy "backend")
  ├─ GET  /v1/secret/data/sellerflow/<drawer>  × 8
  └─ process.env[KEY] = value
main.ts:13  NestFactory.create(AppModule)   → modules read process.env as before
```

- **Fail fast**: any problem (no files, login refused, missing drawer) stops the backend with a clear error.
- **Local dev** (`make dev` / `make backend`, outside Docker): no Vault, `NODE_ENV` not `production`
  → the loader prints a warning and the backend reads `.env` (via `ENV_FILE`, `app.module.ts`).
- **Docker without Vault**: the backend stops (`VAULT_ADDR is missing`).

---

## 5. Security choices

| Choice | Where |
|---|---|
| The backend container receives **no secrets** (`env_file` replaced by `.env.backend`) | `docker-compose.security.yml` (`env_file: !override`) |
| Secrets stored **encrypted** in Vault, unreadable while sealed | `vault-data` volume |
| HTTPS between backend and Vault (self-signed certificate, trusted by the backend) | `vault.hcl` listener, `NODE_EXTRA_CA_CERTS` |
| Vault on an **internal** network, no published port: the frontend cannot reach it | `vault-net` (`internal: true`) |
| **Least privilege**: the backend can only **read** `secret/data/sellerflow/*` | `vault/policies/backend.hcl` |
| Short-lived token: 1h (max 4h) | `init.sh` (`token_ttl=1h`) |
| **Audit log**: every login and read is recorded (values hashed) | `init.sh` (`vault audit enable file`) |
| Root token **revoked** after setup | `init.sh` (`vault token revoke -self`) |
| Unseal keys and certificates never committed | `vault/.gitignore`, `vault/tls/.gitignore` |

---

## 6. Check it yourself

```bash
make ps                                                            # vault, backend… Up; vault-certs, vault-init Exited (0)
docker logs ft_transcendence-vault-init-1                          # setup messages
docker exec ft_transcendence-vault-1 vault status                  # Initialized true, Sealed false
docker logs backend 2>&1 | grep Vault                              # Vault: 8 secrets loaded
docker exec backend env | grep -E "SECRET|PASSWORD"                # only CLOUDINARY_API_KEY (public)
docker exec frontend node -e "require('dns').lookup('vault', e => console.log(e ? e.code : 'reachable'))"   # ENOTFOUND
```

**Audit log** (who read what, when):
```bash
docker run --rm -u 0 -v ft_transcendence_vault-logs:/logs:ro --entrypoint jq sellerflow-vault-tools -r \
  'select(.type=="response") | [.time[11:19], .request.operation, .request.path, (.auth.display_name // "-"), (if .error then "DENIED" else "ok" end)] | @tsv' \
  /logs/audit.log
```
Only the backend: add `and .auth.display_name=="approle"` to the `select(...)`.

---

## 7. Adding a new secret

1. `.env` (and `.env.example`, empty value): `NEW_SECRET=...`
2. `vault/scripts/init.sh`: one check line + one `vault kv put secret/sellerflow/<drawer> NEW_SECRET=-` line
3. `backend/src/config/vault.loader.ts`: one line in `VAULT_SECRETS`
4. Recreate Vault (secrets are stored only on a **new** Vault): `make down`, remove the `vault-data` volume, `make up`

A new **setting** (not secret) goes in `.env` **and** `.env.backend` (+ `.env.backend.example`).

---

## 8. Files

| File | Role |
|---|---|
| `docker-compose.security.yml` | Vault services + backend override |
| `vault/config/vault.hcl` | Vault server config (file storage, TLS, UI) |
| `vault/policies/backend.hcl` | backend rights: read only |
| `vault/scripts/gen-certs.sh` | self-signed certificate |
| `vault/scripts/init.sh` | init, unseal, secrets, policy, audit, AppRole, revoke root |
| `vault/tools/Dockerfile` | Vault image + `openssl` + `jq` |
| `vault/README.md` | manual unseal procedure |
| `backend/src/config/vault.loader.ts` | backend loader |
| `.env.backend.example` | settings given to the backend |

---

## 9. Limits (dev setup, known trade-offs)

- **Self-signed certificate**: fine inside Docker; a real deployment uses a trusted CA.
- **Unseal keys on the same disk** (`vault/keys/init.json`) for automatic unseal: dev only.
  In production the keys are split between people, or Vault uses cloud **auto-unseal** (KMS).
- **`postgres` and `pg-backup` still get `POSTGRES_PASSWORD` from `.env`**: the database needs it to start.
- The backend holds the secrets **in memory** while it runs: unavoidable, it has to use them.
