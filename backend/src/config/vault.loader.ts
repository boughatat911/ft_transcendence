import { readFileSync } from 'node:fs';

const APPROLE_FOLDER = '/vault/approle';

type VaultSecret = {
  drawer: string;
  key: string;
};

const VAULT_SECRETS: VaultSecret[] = [
  { drawer: 'postgres', key: 'POSTGRES_PASSWORD' },
  { drawer: 'jwt', key: 'JWT_SECRET' },
  { drawer: 'smtp', key: 'SMTP_PASSWORD' },
  { drawer: 'groq', key: 'GROQ_API_KEY' },
  { drawer: 'google', key: 'CLIENT_SECRET' },
  { drawer: 'session', key: 'SESSION_SECRET' },
  { drawer: 'cloudinary', key: 'CLOUDINARY_API_SECRET' },
  { drawer: 'superadmin', key: 'SUPER_ADMIN_PASSWORD' },
];

function readAppRoleFile(name: string): string {
  const value = readFileSync(`${APPROLE_FOLDER}/${name}`, 'utf8').trim();
  if (value === '') {
    throw new Error(`Vault: ${APPROLE_FOLDER}/${name} is empty`);
  }
  return value;
}

async function loginToVault(address: string): Promise<string> {
  const response = await fetch(`${address}/v1/auth/approle/login`, {
    method: 'POST',
    body: JSON.stringify({
      role_id: readAppRoleFile('role_id'),
      secret_id: readAppRoleFile('secret_id'),
    }),
  });
  if (!response.ok) {
    throw new Error(`Vault: login refused (status ${response.status})`);
  }
  const body = (await response.json()) as { auth: { client_token: string } };
  return body.auth.client_token;
}

async function readSecret(address: string, token: string, secret: VaultSecret): Promise<string> {
  const response = await fetch(`${address}/v1/secret/data/sellerflow/${secret.drawer}`, {
    headers: { 'X-Vault-Token': token },
  });
  if (!response.ok) {
    throw new Error(`Vault: cannot read drawer "${secret.drawer}" (status ${response.status})`);
  }
  const body = (await response.json()) as { data: { data: Record<string, string> } };
  const value = body.data.data[secret.key];
  if (!value) {
    throw new Error(`Vault: drawer "${secret.drawer}" has no ${secret.key}`);
  }
  return value;
}

export async function loadVaultSecrets(): Promise<void> {
  const address = process.env.VAULT_ADDR;
  if (!address) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Vault: VAULT_ADDR not set, local dev uses .env');
      return;
    }
    throw new Error('Vault: VAULT_ADDR is missing, start with docker-compose.security.yml');
  }

  const token = await loginToVault(address);

  for (const secret of VAULT_SECRETS) {
    process.env[secret.key] = await readSecret(address, token, secret);
  }

  console.log(`Vault: ${VAULT_SECRETS.length} secrets loaded`);
}
