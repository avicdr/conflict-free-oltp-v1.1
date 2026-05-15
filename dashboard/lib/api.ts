const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8888';
const WS  = process.env.NEXT_PUBLIC_WS_URL  || 'ws://localhost:8888/ws';

export { API, WS };

export async function getPeers() {
  const r = await fetch(`${API}/api/peers`);
  return r.json();
}

export async function execSql(peerId: string, sql: string) {
  const r = await fetch(`${API}/api/peer/${peerId}/exec`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql }),
  });
  return r.json();
}

export async function querySql(peerId: string, sql: string) {
  const r = await fetch(`${API}/api/peer/${peerId}/query?sql=${encodeURIComponent(sql)}`);
  return r.json();
}

export async function syncPair(from: string, to: string) {
  const r = await fetch(`${API}/api/sync`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to }),
  });
  return r.json();
}

export async function syncAll() {
  const r = await fetch(`${API}/api/sync/all`, { method: 'POST' });
  return r.json();
}

export async function togglePartition(peerId: string) {
  const r = await fetch(`${API}/api/peer/${peerId}/partition`, { method: 'POST' });
  return r.json();
}

export async function runScenario(name: string) {
  const r = await fetch(`${API}/api/scenario`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return r.json();
}

export async function setChaos(config: { delay_ms?: number; drop_rate?: number }) {
  const r = await fetch(`${API}/api/chaos`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  return r.json();
}

export async function resetCluster() {
  const r = await fetch(`${API}/api/reset`, { method: 'POST' });
  return r.json();
}

export async function addPeer() {
  const r = await fetch(`${API}/api/peer`, { method: 'POST' });
  return r.json();
}

export async function removePeer(id: string) {
  const r = await fetch(`${API}/api/peer/${id}`, { method: 'DELETE' });
  return r.json();
}
