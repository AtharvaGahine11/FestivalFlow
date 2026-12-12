const API_BASE = '/api';

function getToken() {
  try {
    return localStorage.getItem('ff_token');
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const msg = data?.message || `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

export const api = {
  // Auth
  login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  demoAccounts: () => request('/auth/demo-accounts'),

  // Core Festival, Volunteers, Activities, Compatibility
  health: () => request('/health'),
  getFestivals: () => request('/festivals'),
  getActiveFestival: () => request('/festivals/active'),
  createFestival: (festival) => request('/festivals', { method: 'POST', body: JSON.stringify(festival) }),
  activateFestival: (id) => request(`/festivals/${id}/activate`, { method: 'POST' }),
  resetDemo: () => request('/festivals/demo/reset', { method: 'POST' }),

  getVolunteers: () => request('/volunteers'),
  getVolunteerDetail: (id) => request(`/volunteers/${id}`),
  getVolunteerStatistics: () => request('/volunteers/statistics'),
  getMyVolunteerProfile: () => request('/volunteers/me'),
  addVolunteer: (v) => request('/volunteers', { method: 'POST', body: JSON.stringify(v) }),
  updateVolunteer: (id, v) => request(`/volunteers/${id}`, { method: 'PUT', body: JSON.stringify(v) }),
  deleteVolunteer: (id) => request(`/volunteers/${id}`, { method: 'DELETE' }),
  bulkVolunteerAction: (payload) => request('/volunteers/bulk-action', { method: 'POST', body: JSON.stringify(payload) }),
  importVolunteersCsv: (csv) => request('/volunteers/import', { method: 'POST', body: JSON.stringify({ csv }) }),
  exportVolunteersCsv: async () => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/volunteers/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export volunteers CSV');
    return res.text();
  },

  getActivities: () => request('/activities'),
  addActivity: (a) => request('/activities', { method: 'POST', body: JSON.stringify(a) }),
  updateActivity: (id, a) => request(`/activities/${id}`, { method: 'PUT', body: JSON.stringify(a) }),
  deleteActivity: (id) => request(`/activities/${id}`, { method: 'DELETE' }),

  getCompatibility: () => request('/compatibility'),
  updateCompatibility: (payload) => request('/compatibility', { method: 'POST', body: JSON.stringify(payload) }),

  // Allocation & Algorithm Lab
  getConfig: () => request('/allocation/config'),
  saveConfig: (config) => request('/allocation/configure', { method: 'POST', body: JSON.stringify(config) }),
  solveAllocation: () => request('/allocation/solve', { method: 'POST' }),
  getLatestResult: () => request('/allocation/result'),
  getRunHistory: () => request('/allocation/history'),
  getTrace: () => request('/allocation/trace'),
  getStatistics: () => request('/allocation/statistics'),
  stepSimulator: (action, index) => request('/allocation/step', { method: 'POST', body: JSON.stringify({ action, index }) }),
  resetSimulator: () => request('/allocation/reset', { method: 'POST' }),
  getComplexityAnalysis: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.v !== undefined) qs.set('v', params.v);
    if (params.s !== undefined) qs.set('s', params.s);
    if (params.cap !== undefined) qs.set('cap', params.cap);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/analysis/complexity${suffix}`);
  },
  runAllTests: () => request('/tests/run-all'),
  runSingleTest: (id) => request(`/tests/run/${id}`, { method: 'POST' }),

  // Teams & Shifts
  getTeams: (myTeamOnly = false) => request(`/teams${myTeamOnly ? '?myTeamOnly=true' : ''}`),
  createTeam: (payload) => request('/teams', { method: 'POST', body: JSON.stringify(payload) }),
  addTeamMember: (teamId, volunteerId) => request(`/teams/${teamId}/members`, { method: 'POST', body: JSON.stringify({ volunteerId }) }),
  getShifts: () => request('/shifts'),
  createShift: (shift) => request('/shifts', { method: 'POST', body: JSON.stringify(shift) }),
  getShiftRequests: (volunteerId) => request(`/shifts/requests${volunteerId ? `?volunteerId=${volunteerId}` : ''}`),
  createShiftRequest: (payload) => request('/shifts/requests', { method: 'POST', body: JSON.stringify(payload) }),
  reviewShiftRequest: (id, status) => request(`/shifts/requests/${id}/review`, { method: 'POST', body: JSON.stringify({ status }) }),

  // QR Attendance
  getQr: (volunteerId) => request(`/attendance/qr/${volunteerId}`),
  revokeQr: (volunteerId) => request(`/attendance/qr/${volunteerId}/revoke`, { method: 'POST' }),
  scanQr: (token, action = 'CHECK_IN') => request('/attendance/scan', { method: 'POST', body: JSON.stringify({ token, action }) }),
  manualAttendance: (payload) => request('/attendance/manual', { method: 'POST', body: JSON.stringify(payload) }),
  getAllAttendance: () => request('/attendance'),
  getVolunteerAttendance: (volunteerId) => request(`/attendance/volunteer/${volunteerId}`),

  // Tasks
  getTasks: (volunteerId) => request(`/tasks${volunteerId ? `?volunteerId=${volunteerId}` : ''}`),
  createTask: (payload) => request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (id, status, completionProof) => request(`/tasks/${id}/status`, { method: 'POST', body: JSON.stringify({ status, completionProof }) }),

  // Emergency Replacements
  getEmergencyRequests: () => request('/emergency'),
  suggestReplacements: (activityId, excludedVolunteerId) => request(`/emergency/suggestions?activityId=${activityId}&excludedVolunteerId=${excludedVolunteerId}`),
  createEmergency: (payload) => request('/emergency', { method: 'POST', body: JSON.stringify(payload) }),
  approveEmergency: (id, replacementVolunteerId) => request(`/emergency/${id}/approve`, { method: 'POST', body: JSON.stringify({ replacementVolunteerId }) }),

  // Venue Map & Notifications
  getVenueLocations: () => request('/venue'),
  saveVenueLocation: (loc) => request('/venue', { method: 'POST', body: JSON.stringify(loc) }),
  deleteVenueLocation: (id) => request(`/venue/${id}`, { method: 'DELETE' }),
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
  getAuditLogs: () => request('/audit'),

  // Certificates & Design Studio
  listCertificates: () => request('/certificates'),
  listVolunteerCertificates: (volunteerId) => request(`/certificates/volunteer/${volunteerId}`),
  getCertificateEligibility: (certType) => request(`/certificates/eligibility${certType ? `?certificateType=${encodeURIComponent(certType)}` : ''}`),
  getCertificateStatistics: () => request('/certificates/statistics'),
  getCertificateAudit: () => request('/certificates/audit'),
  issueCertificate: (payload) => request('/certificates/issue', { method: 'POST', body: JSON.stringify(payload) }),
  generateCertificate: (payload) => request('/certificates/generate', { method: 'POST', body: JSON.stringify(payload) }),
  bulkGenerateCertificates: (volunteerIds, template) => request('/certificates/bulk-generate', { method: 'POST', body: JSON.stringify({ volunteerIds, template }) }),
  revokeCertificate: (id, reason) => request(`/certificates/${id}/revoke`, { method: 'POST', body: JSON.stringify({ reason }) }),
  reissueCertificate: (id) => request(`/certificates/${id}/reissue`, { method: 'POST' }),
  listCertificateTemplates: () => request('/certificate-templates'),
  saveCertificateTemplate: (tpl) => request('/certificate-templates', { method: 'POST', body: JSON.stringify(tpl) }),
  verifyCertificate: (code) => request(`/public/certificates/verify/${code}`),
  downloadCertificatePdf: async (certId) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/certificates/${certId}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to download certificate PDF');
    return res.blob();
  },
  downloadBulkCertificatesZip: async (certificateIds) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/certificates/bulk-zip`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(certificateIds),
    });
    if (!res.ok) throw new Error('Failed to download certificates ZIP');
    return res.blob();
  },

  // AI Assistant & Live Command Center
  askAi: (prompt) => request('/ai/ask', { method: 'POST', body: JSON.stringify({ prompt }) }),
  getLiveSnapshot: () => request('/live/snapshot'),
  createLiveEventSource: () => {
    const token = getToken();
    return new EventSource(`${API_BASE}/live/stream?token=${encodeURIComponent(token || '')}`);
  },
};
