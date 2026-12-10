const API_URL = process.env.DOMAIN ?? '/api';

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message);
    }
}

async function getApiError(response: Response): Promise<Error> {
    const fallback = `Request failed (${response.status})`;

    try {
        const body: unknown = await response.json();

        if (typeof body === 'object' && body !== null && 'message' in body) {
            const message = body.message;

            if (typeof message === 'string' && message.trim()) {
                return new ApiError(message, response.status);
            }

            if (Array.isArray(message)) {
                const messages = message.filter(
                    (item): item is string => typeof item === 'string' && item.trim().length > 0
                );

                if (messages.length > 0) {
                    return new ApiError(messages.join(' '), response.status);
                }
            }
        }
    } catch {
        // Non-JSON responses still need a readable HTTP error.
    }

    return new ApiError(fallback, response.status);
}

export async function apiGet<T>(path: string): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        cache: 'no-store',
        credentials: 'include'
    });

    if (!response.ok) {
        throw await getApiError(response);
    }

    const data: T = await response.json();

    return data;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        credentials: 'include',
    });

    if (!response.ok) {
        throw await getApiError(response);
    }

    const data: T = await response.json();

    return data;
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        credentials: 'include'
    });

    if (!response.ok) {
        throw await getApiError(response);
    }

    const data: T = await response.json();

    return data;
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    credentials: 'include'
  });

  if (!response.ok) {
    throw await getApiError(response);
  }

  const data: T = await response.json();

  return data;
}

export async function apiDelete<T>(path: string): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) throw await getApiError(response);
    return response.json();
}

export async function apiDownload(path: string, filename: string): Promise<void> {
    const response = await fetch(`${API_URL}${path}`, {
        cache: 'no-store',
        credentials: 'include'
    });

    if (!response.ok) {
        throw await getApiError(response);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}
