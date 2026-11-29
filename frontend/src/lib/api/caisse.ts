import { apiGet, apiPost, apiPatch } from './client';
import type { CaisseSession } from '@/components/caisse/types';

export function getActiveSession(): Promise<CaisseSession | null> {
    return apiGet<CaisseSession | null>('/caisse/sessions/active');
}

export function openSession(openingBalance: number): Promise<CaisseSession> {
    return apiPost<CaisseSession>('/caisse/sessions', {
        opening_balance: openingBalance
    });
}

export function closeSession(sessionId: number, closingBalance: number): Promise<CaisseSession> {
    return apiPatch<CaisseSession>(`/caisse/sessions/${sessionId}/close`, {
        closing_balance: closingBalance
    });
}

export function getSession(sessionId: number): Promise<CaisseSession> {
    return apiGet<CaisseSession>(`/caisse/sessions/${sessionId}`);
}
