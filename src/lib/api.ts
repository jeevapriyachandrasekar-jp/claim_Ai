const API_URL = '';

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Something went wrong');
  }
  return response.json();
}

export const authApi = {
  login: (credentials: any) => apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data: any) => apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => apiFetch('/api/auth/me'),
};

export const documentApi = {
  list: () => apiFetch('/api/documents'),
  create: (data: any) => apiFetch('/api/documents', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) => apiFetch(`/api/documents/${id}`, { method: 'DELETE' }),
};

export const claimApi = {
  list: () => apiFetch('/api/claims'),
  create: (data: any) => apiFetch('/api/claims', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch(`/api/claims/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

export const uploadApi = {
  upload: (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return apiFetch('/api/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let fetch set the boundary
    });
  },
};
