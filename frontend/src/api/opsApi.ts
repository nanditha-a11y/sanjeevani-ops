/// <reference types="vite/client" />

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/ops';

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${options?.method ?? 'GET'} ${path} failed (${res.status})`);
  return res.json();
}

export const opsApi = {
  bootstrap: () => request('/bootstrap'),

  // Patients
  createPatient: (body: unknown) =>
    request('/patients', { method: 'POST', body: JSON.stringify(body) }),
  updatePatient: (id: string, body: unknown) =>
    request(`/patients/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deletePatient: (id: string) =>
    request(`/patients/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Beds & Wards
  createBed: (body: unknown) =>
    request('/beds', { method: 'POST', body: JSON.stringify(body) }),
  updateBed: (id: string, body: unknown) =>
    request(`/beds/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  createWard: (body: unknown) =>
    request('/wards', { method: 'POST', body: JSON.stringify(body) }),
  deleteWard: (id: string) =>
    request(`/wards/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Isolation Rooms
  createIsolationRoom: (body: unknown) =>
    request('/isolation', { method: 'POST', body: JSON.stringify(body) }),
  updateIsolationRoom: (roomId: string, body: unknown) =>
    request(`/isolation/${encodeURIComponent(roomId)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteIsolationRoom: (roomId: string) =>
    request(`/isolation/${encodeURIComponent(roomId)}`, { method: 'DELETE' }),

  // Blood Bank & Campaigns
  createCampaign: (body: unknown) =>
    request('/campaigns', { method: 'POST', body: JSON.stringify(body) }),
  updateCampaign: (id: string, body: unknown) =>
    request(`/campaigns/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteCampaign: (id: string) =>
    request(`/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateBloodInventory: (bloodType: string, body: unknown) =>
    request(`/blood-inventory/${encodeURIComponent(bloodType)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  updateDonor: (id: string, body: unknown) =>
    request(`/donors/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Lab, Claims, Feedback, Alerts & Trash
  updateLabTest: (id: string, body: unknown) =>
    request(`/lab-tests/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  createClaim: (body: unknown) =>
    request('/claims', { method: 'POST', body: JSON.stringify(body) }),
  updateClaim: (claimId: string, body: unknown) =>
    request(`/claims/${encodeURIComponent(claimId)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteClaim: (claimId: string) =>
    request(`/claims/${encodeURIComponent(claimId)}`, { method: 'DELETE' }),
  createFeedback: (body: unknown) =>
    request('/feedback', { method: 'POST', body: JSON.stringify(body) }),
  updateFeedback: (id: string, body: unknown) =>
    request(`/feedback/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteAlert: (id: string) =>
    request(`/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  createTrash: (body: unknown) =>
    request('/trash', { method: 'POST', body: JSON.stringify(body) }),
  deleteTrash: (id: string) =>
    request(`/trash/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Departments, Workloads & About Us
  saveDepartment: (id: string, body: unknown) =>
    request(`/departments/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteDepartment: (id: string) =>
    request(`/departments/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  saveWorkload: (doctorId: string, body: unknown) =>
    request(`/workloads/${encodeURIComponent(doctorId)}`, { method: 'PUT', body: JSON.stringify(body) }),
  saveAboutUs: (body: unknown) =>
    request('/about-us', { method: 'PUT', body: JSON.stringify(body) }),
};

export function syncApi(promise: Promise<unknown>) {
  promise.catch((err) => console.warn('[API sync skipped]:', err));
}