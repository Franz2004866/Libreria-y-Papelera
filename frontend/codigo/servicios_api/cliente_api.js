export async function apiRequest(path, options = {}) {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`La API respondió con estado ${response.status}.`);
  }

  return response.json();
}

export function getApiHealth() {
  return apiRequest('/health');
}
