#!/bin/sh

set -e

if [ ! -f "/waf/tls/waf.key" ] || [ ! -f "/waf/tls/waf.crt" ];
then
    rm -rf /waf/tls/waf.key /waf/tls/waf.crt
    openssl req -x509 -newkey rsa:4096 -sha256 -days 365 -nodes \
     -keyout /waf/tls/waf.key -out /waf/tls/waf.crt \
     -subj "/CN=localhost" \
     -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
    echo "certificate created"
else
    echo "certificate already exists"
fi

chown nginx /waf/tls/waf.key
chmod 600 /waf/tls/waf.key
chmod 644 /waf/tls/waf.crt
