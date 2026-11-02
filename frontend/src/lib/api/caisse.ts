import { apiRequest } from "./client";

export type CaisseSession = {
  id: number;
  organization_id: number;
  user_id: number | null;
  initial_amount: string | number;
  final_amount: string | number;
  start_time: string;
  end_time: string | null;
  is_active: boolean;
};

export function getActiveCaisseSession() {
  return apiRequest<CaisseSession | null>("/caisse/sessions/active");
}

export function openCaisseSession(initial_amount: number) {
  return apiRequest<CaisseSession>("/caisse/sessions", {
    method: "POST",
    body: JSON.stringify({ initial_amount }),
  });
}

export function closeCaisseSession(id: number, final_amount: number) {
  return apiRequest<CaisseSession>(`/caisse/sessions/${id}/close`, {
    method: "PATCH",
    body: JSON.stringify({ final_amount }),
  });
}
