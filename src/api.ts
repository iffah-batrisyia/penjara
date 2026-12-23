const AUTH_URL = import.meta.env.VITE_AUTH_URL;
const DATA_URL = import.meta.env.VITE_DATA_URL;

// 1. Fungsi untuk Log Masuk (Panggil serepos-auth)
export async function loginUser(username: string, password: string) {
  const response = await fetch(`${AUTH_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return response.json();
}

// 2. Fungsi untuk Ambil Semua Rekod (Panggil serepos-data)
export async function getRecords() {
  const response = await fetch(`${DATA_URL}/api/records`);
  return response.json();
}

// 3. Fungsi untuk Tambah Rekod Baharu (Panggil serepos-data)
export async function addRecord(title: string, description: string, status = 'Aktif') {
  const response = await fetch(`${DATA_URL}/api/records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, status }),
  });
  return response.json();
}
