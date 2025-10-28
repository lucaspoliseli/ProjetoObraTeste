// src/services/obraService.js
const STORAGE_KEY = "obras";

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}
function save(obras) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obras));
}

export function listObras() {
  return load();
}

export function getObraById(id) {
  return load().find(o => String(o.id) === String(id)) || null;
}

export function addObra(data) {
  const obras = load();
  // gere um id simples e estável (string)
  const id = String(Date.now());
  const nova = { id, etapas: [], ...data };
  obras.push(nova);
  save(obras);
  return nova; // <<< importante: retorna a obra criada (com id)
}

export function updateObra(id, partial) {
  const obras = load();
  const i = obras.findIndex(o => String(o.id) === String(id));
  if (i === -1) return null;
  obras[i] = { ...obras[i], ...partial };
  save(obras);
  return obras[i];
}
