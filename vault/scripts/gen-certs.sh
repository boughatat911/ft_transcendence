#!/bin/sh

set -e

if [ ! -f "/vault/tls/vault.key" ] || [ ! -f "/vault/tls/vault.crt" ];then
    rm -rf /vault/tls/vault.key /vault/tls/vault.crt
   openssl req -x509 -newkey rsa:4096 -sha256 -days 365 -nodes \
    -keyout /vault/tls/vault.key -out /vault/tls/vault.crt \
    -subj "/CN=vault" \
    -addext "subjectAltName=DNS:vault,DNS:localhost,IP:127.0.0.1"
    echo "certificate created"
else
echo "certificate already exists"
fi

chown vault /vault/tls/vault.key
chmod 600 /vault/tls/vault.key
chmod 644 /vault/tls/vault.crt
