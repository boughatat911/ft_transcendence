#!/bin/sh

set -e

until vault status -format=json > /tmp/status.json 2>/dev/null || [ -s /tmp/status.json ]; do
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
        echo "no keys file: unseal manually (see vault/README.md)"
        until vault status > /dev/null 2>&1; do
          sleep 5
        done
        echo "vault unsealed manually"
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

    printf '%s' "$POSTGRES_PASSWORD" | vault kv put secret/sellerflow/postgres POSTGRES_PASSWORD=- > /dev/null
    printf '%s' "$JWT_SECRET"        | vault kv put secret/sellerflow/jwt      JWT_SECRET=-        > /dev/null
    printf '%s' "$SMTP_PASSWORD"     | vault kv put secret/sellerflow/smtp     SMTP_PASSWORD=-     > /dev/null
    printf '%s' "$GROQ_API_KEY"      | vault kv put secret/sellerflow/groq     GROQ_API_KEY=-      > /dev/null
    echo "4 secrets stored"
    vault policy write backend /vault/policies/backend.hcl
    vault audit enable file file_path=/vault/logs/audit.log
    vault token revoke -self
    jq 'del(.root_token)' /vault/keys/init.json > /tmp/init.json
    mv /tmp/init.json /vault/keys/init.json
    chmod 600 /vault/keys/init.json
    echo "root token revoked"
fi

# echo "initialized=$INITIALIZED sealed=$SEALED"
