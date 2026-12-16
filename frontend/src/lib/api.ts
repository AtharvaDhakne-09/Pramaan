import { apiFetch, ApiResult, API_BASE } from './auth';
import { PublicPassportData, CandidateSummary } from '@/types';

export async function fetchPublicPassport(username: string): Promise<PublicPassportData | null> {
  try {
    const res = await fetch(`${API_BASE}/passport/${username.replace('@', '')}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchDashboardOverview() {
  return apiFetch<ApiResult>('/dashboard/overview');
}

export async function fetchMyProfile() {
  return apiFetch<ApiResult>('/profile/me');
}

export async function updateMyProfile(data: Record<string, unknown>) {
  return apiFetch<ApiResult>('/profile/me', { method: 'PUT', body: JSON.stringify(data) });
}

export async function fetchMyEvidence() {
  return apiFetch<ApiResult>('/evidence/me');
}

export async function uploadEvidenceFile(formData: FormData) {
  return apiFetch<ApiResult>('/evidence/upload', { method: 'POST', body: formData });
}

export async function deleteEvidence(id: number) {
  return apiFetch<ApiResult>(`/evidence/${id}`, { method: 'DELETE' });
}

export async function fetchConnectedAccounts() {
  return apiFetch<ApiResult>('/accounts/me');
}

export async function connectPlatform(platform: string, handle: string) {
  return apiFetch<ApiResult>('/accounts/connect', {
    method: 'POST',
    body: JSON.stringify({ platform, handle }),
  });
}

export async function fetchNotifications() {
  return apiFetch<ApiResult>('/notifications/');
}

export async function fetchCandidates(params: Record<string, string | number> = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v) qs.set(k, String(v)); });
  const token = typeof window !== 'undefined' ? localStorage.getItem('pramaan_access_token') : null;
  const res = await fetch(
    `${API_BASE}/recruiter/search?${qs}`,
    { headers: token ? { Authorization: `Bearer ${token}` } : {} },
  );
  if (!res.ok) return [] as CandidateSummary[];
  const json = await res.json();
  return (json.data?.items || []) as CandidateSummary[];
}

export async function compareCandidates(usernames: string[]) {
  return apiFetch<ApiResult>('/recruiter/compare', {
    method: 'POST',
    body: JSON.stringify({ usernames }),
  });
}

export async function fetchRecruiterReports() {
  return apiFetch<ApiResult>('/recruiter/reports');
}

export async function checkUsername(username: string) {
  const res = await fetch(`${API_BASE}/auth/check-username/${username}`);
  return res.json();
}

export async function registerUser(data: Record<string, unknown>) {
  return apiFetch<{ access_token: string; refresh_token: string; user: Record<string, unknown> }>(
    '/auth/register', { method: 'POST', body: JSON.stringify(data) },
  );
}

export async function loginUser(identifier: string, password: string) {
  return apiFetch<{ access_token: string; refresh_token: string; user: Record<string, unknown> }>(
    '/auth/login', { method: 'POST', body: JSON.stringify({ username_or_email: identifier, password }) },
  );
}

export async function logoutUser(refreshToken: string) {
  return apiFetch<ApiResult>('/auth/logout', {
    method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }),
  });
}
