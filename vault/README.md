# Vault: start and unseal procedure

## 1. Start Vault
docker compose -f docker-compose.security.yml up -d

## 2. Check its state
docker compose -f docker-compose.security.yml exec vault vault status

- Sealed true = Vault is locked: no secret can be read
- Vault is sealed again after every restart or stop

## 3. Unseal (3 times, with 3 different keys)
docker compose -f docker-compose.security.yml exec vault vault operator unseal

- Run it 3 times: Unseal Progress goes 1/3, 2/3, then Sealed false
- Paste the key only when Vault asks for it (hidden input)
- Never type a key directly in the command: it would be saved in your shell history

## 4. Where the keys are
- 5 unseal keys (3 needed) and the root token were created once, at init
- They are kept offline by the security owner, never in this repo, never in a chat
- Lose 3 keys = Vault stays sealed forever