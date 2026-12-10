#!/bin/sh

set -e

TRIES=0
until vault status -format=json > /tmp/status.json 2>/dev/null || [ -s /tmp/status.json ]; do
    TRIES=$((TRIES + 1))
    if [ "$TRIES" -ge 30 ]; then
        echo "vault not reachable after 60 s (check the vault container logs and vault/tls)"
        exit 1
    fi
    echo "waiting for vault..."
    sleep 2
done

INITIALIZED=$(jq -r '.initialized' /tmp/status.json)
SEALED=$(jq -r '.sealed' /tmp/status.json)


NEW_VAULT=false


if [ $INITIALIZED = "false" ];then
    echo "initializing vault..."
    vault operator init -key-shares=5 -key-threshold=3 -format=json > "/vault/keys/init.json"
    chmod 600 "/vault/keys/init.json"
    NEW_VAULT=true

else
    echo "vault already initialized"

fi


if [ $SEALED = "true" ]; then
    if [ -f "/vault/keys/init.json" ]; then
        echo "unsealing vault..."
        for i in 0 1 2; do
           KEY=$(jq -r ".unseal_keys_b64[$i]" "/vault/keys/init.json")
           vault operator unseal "$KEY" > /dev/null
        done
        echo "vault unsealed..."
    else
        echo "Vault data is initialized but vault/keys/init.json is missing."
        echo "Copy init.json from the folder that created this Docker volume,"
        echo "or start this clone under another project name (COMPOSE_PROJECT_NAME or a different folder name)."
        echo "See vault/README.md to unseal manually."
        exit 1
    fi
else
    echo "vault already unsealed"
fi


if [ "$NEW_VAULT" = "true" ]; then
    echo "setting up vault..."
    export VAULT_TOKEN=$(jq -r ".root_token" /vault/keys/init.json)
    vault secrets enable -path=secret kv-v2
    [ -n "$POSTGRES_PASSWORD" ] || { echo "POSTGRES_PASSWORD missing in .env"; exit 1; }
    [ -n "$JWT_SECRET" ]        || { echo "JWT_SECRET missing in .env"; exit 1; }
    [ -n "$SMTP_PASSWORD" ]     || { echo "SMTP_PASSWORD missing in .env"; exit 1; }
    [ -n "$GROQ_API_KEY" ]      || { echo "GROQ_API_KEY missing in .env"; exit 1; }
    [ -n "$CLIENT_SECRET" ]         || { echo "CLIENT_SECRET missing in .env"; exit 1; }
    [ -n "$SESSION_SECRET" ]        || { echo "SESSION_SECRET missing in .env"; exit 1; }
    [ -n "$CLOUDINARY_API_SECRET" ] || { echo "CLOUDINARY_API_SECRET missing in .env"; exit 1; }  
    [ -n "$SUPER_ADMIN_PASSWORD" ]  || { echo "SUPER_ADMIN_PASSWORD missing in .env"; exit 1; }
    printf '%s' "$POSTGRES_PASSWORD" | vault kv put secret/sellerflow/postgres POSTGRES_PASSWORD=- > /dev/null
    printf '%s' "$JWT_SECRET"        | vault kv put secret/sellerflow/jwt      JWT_SECRET=-        > /dev/null
    printf '%s' "$SMTP_PASSWORD"     | vault kv put secret/sellerflow/smtp     SMTP_PASSWORD=-     > /dev/null
    printf '%s' "$GROQ_API_KEY"      | vault kv put secret/sellerflow/groq     GROQ_API_KEY=-      > /dev/null
    printf '%s' "$CLIENT_SECRET"         | vault kv put secret/sellerflow/google     CLIENT_SECRET=-         > /dev/null
    printf '%s' "$SESSION_SECRET"        | vault kv put secret/sellerflow/session    SESSION_SECRET=-        > /dev/null
    printf '%s' "$CLOUDINARY_API_SECRET" | vault kv put secret/sellerflow/cloudinary CLOUDINARY_API_SECRET=- > /dev/null  
    printf '%s' "$SUPER_ADMIN_PASSWORD"  | vault kv put secret/sellerflow/superadmin SUPER_ADMIN_PASSWORD=-  > /dev/null
    echo "8 secrets stored"
    vault policy write backend /vault/policies/backend.hcl
    vault audit enable file file_path=/vault/logs/audit.log
    vault auth enable approle
    vault write auth/approle/role/backend token_policies=backend token_ttl=1h token_max_ttl=4h
    vault read -field=role_id auth/approle/role/backend/role-id > /vault/approle/role_id
    vault write -f -field=secret_id auth/approle/role/backend/secret-id > /vault/approle/secret_id
    chmod 644 /vault/approle/role_id /vault/approle/secret_id
    echo "approle created"
    vault token revoke -self
    jq 'del(.root_token)' /vault/keys/init.json > /tmp/init.json
    mv /tmp/init.json /vault/keys/init.json
    chmod 600 /vault/keys/init.json
    echo "root token revoked"
fi

# echo "initialized=$INITIALIZED sealed=$SEALED"
