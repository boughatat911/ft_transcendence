import { apiGet, apiPut } from './client';

export type SettingsData = {
  businessName: string;
  businessType: string;
  phone: string;
  city?: string;
  address?: string;
  currency: string;
  language: string;
  rtl: boolean;
  dateFormat: string;
  notifyLowStock: boolean;
  notifyDailyCaisse: boolean;
  notifyRefunds: boolean;
  notifyWeeklyDigest: boolean;
};

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  email: string;
  phone?: string;
  color: "green" | "sky" | "amber" | "indigo";
  active: boolean;
};

export type UpdateAccountInput = {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export async function getSettings(): Promise<SettingsData> {
  return apiGet<SettingsData>('/settings');
}

export async function updateSettings(
  settings: Partial<SettingsData>
): Promise<{ message: string; settings: SettingsData }> {
  return apiPut('/settings', settings);
}

export async function getTeam(): Promise<TeamMember[]> {
  return apiGet<TeamMember[]>('/settings/team');
}

export async function updateAccount(
  input: UpdateAccountInput
): Promise<{ message: string; user: unknown }> {
  return apiPut('/settings/account', input);
}

export async function changePassword(
  input: ChangePasswordInput
): Promise<{ message: string }> {
  return apiPut('/settings/password', input);
}