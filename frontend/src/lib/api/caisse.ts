import { apiRequest } from "./client";

export type CaisseSession = {
  id: number;
  organization_id: number;
  user_id: number | null;
  opening_balance: string | number;
  closing_balance: string | number;
  open_time: string;
  close_time: string | null;
  is_active: boolean;
};

export function getActiveCaisseSession() {
  return apiRequest<CaisseSession | null>("/caisse/sessions/active");
}

export function openCaisseSession(opening_balance: number) {
  return apiRequest<CaisseSession>("/caisse/sessions", {
    method: "POST",
    body: JSON.stringify({ opening_balance }),
  });
}

export function closeCaisseSession(id: number, closing_balance: number) {
  return apiRequest<CaisseSession>(`/caisse/sessions/${id}/close`, {
    method: "PATCH",
    body: JSON.stringify({ closing_balance }),
  });
}
