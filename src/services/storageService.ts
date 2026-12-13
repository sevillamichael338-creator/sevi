import type {
  AppDatabaseState,
  CargoId,
  Evaluado,
  SimulacroRecord,
  SyncDatabasePayload,
} from '../types/domain';

const LOCAL_CACHE_KEY = 'consultoria_sevilla_cache_v1';
const PENDING_SYNC_KEY = 'consultoria_sevilla_pending_sync_v1';
const IDB_NAME = 'consultoria_sevilla_idb';
const IDB_VERSION = 1;
const IDB_STORE = 'app_state';
const IDB_KEY = 'primary_snapshot';

function normalizeId(value: string): string {
  return value.trim().replace(/\s+/g, '');
}

const SYNC_CHANNEL_NAME = 'consultoria_sevilla_sync_v1';

function readPendingSyncIds(): string[] {
  try {
    const raw = window.localStorage.getItem(PENDING_SYNC_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writePendingSyncIds(ids: string[]): void {
  try {
    const unique = Array.from(new Set(ids.filter(Boolean)));
    if (unique.length === 0) {
      window.localStorage.removeItem(PENDING_SYNC_KEY);
    } else {
      window.localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(unique));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingSyncCount(): number {
  return readPendingSyncIds().length;
}

function addPendingSyncId(simId: string): void {
  const current = readPendingSyncIds();
  if (!current.includes(simId)) {
    writePendingSyncIds([...current, simId]);
  }
}

function removePendingSyncId(simId: string): void {
  const current = readPendingSyncIds();
  if (current.includes(simId)) {
    writePendingSyncIds(current.filter((id) => id !== simId));
  }
}

export function subscribeServerEvents(
  onUpdate: (info: {version: number; updatedAt: string}) => void,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
    return () => {};
  }

  let closed = false;
  let source: EventSource | null = null;
  let reconnectTimer: number | null = null;

  const connect = () => {
    if (closed) return;
    try {
      source = new EventSource('/api/events');
      source.onopen = () => {
        onConnectionChange?.(true);
      };
      source.addEventListener('connected', () => {
        onConnectionChange?.(true);
      });
      source.addEventListener('db-updated', (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data) as {version: number; updatedAt: string};
          onUpdate(data);
        } catch {
          onUpdate({version: Date.now(), updatedAt: new Date().toISOString()});
        }
      });
      source.onerror = () => {
        onConnectionChange?.(false);
        source?.close();
        source = null;
        if (!closed && reconnectTimer === null) {
          reconnectTimer = window.setTimeout(() => {
            reconnectTimer = null;
            connect();
          }, 4000);
        }
      };
    } catch {
      onConnectionChange?.(false);
    }
  };

  connect();

  return () => {
    closed = true;
    onConnectionChange?.(false);
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
    }
    source?.close();
  };
}

function normalizeSnapshot(raw: Partial<AppDatabaseState> | null | undefined): SyncDatabasePayload {
  return {
    evaluados: Array.isArray(raw?.evaluados) ? raw.evaluados : [],
    simulacros: Array.isArray(raw?.simulacros) ? raw.simulacros : [],
    deletedEvaluados:
      raw?.deletedEvaluados && typeof raw.deletedEvaluados === 'object'
        ? raw.deletedEvaluados
        : {},
    deletedSimulacros:
      raw?.deletedSimulacros && typeof raw.deletedSimulacros === 'object'
        ? raw.deletedSimulacros
        : {},
    ...(typeof raw?.savedAt === 'string' ? {savedAt: raw.savedAt} : {}),
  };
}

function notifyCrossTabUpdate(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({type: 'db-updated', at: Date.now()});
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

export function subscribeCrossTabSync(onRemoteChange: () => void): () => void {
  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = () => onRemoteChange();
    }
  } catch {
    channel = null;
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_CACHE_KEY) {
      onRemoteChange();
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('storage', onStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close error
      }
    }
  };
}

function openSnapshotDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIndexedDb(): Promise<SyncDatabasePayload | null> {
  const db = await openSnapshotDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as Partial<AppDatabaseState> | undefined;
        if (val && Array.isArray(val.evaluados) && Array.isArray(val.simulacros)) {
          resolve(normalizeSnapshot(val));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function writeToIndexedDb(snapshot: SyncDatabasePayload): Promise<void> {
  const db = await openSnapshotDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(snapshot, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

function saveLocalStorageSnapshot(snapshot: SyncDatabasePayload): void {
  try {
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // If localStorage hits 5MB quota due to detailed exam items, keep compact metadata copy
    // while IndexedDB retains full item history.
    try {
      const compact: SyncDatabasePayload = {
        ...snapshot,
        simulacros: snapshot.simulacros.map((s, idx) =>
          idx < 10 ? s : {...s, items: []}
        ),
      };
      window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota issues
    }
  }
}

function loadLocalStorageSnapshot(): SyncDatabasePayload | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppDatabaseState>;
    if (Array.isArray(parsed.evaluados) && Array.isArray(parsed.simulacros)) {
      return normalizeSnapshot(parsed);
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

async function loadDurableSnapshot(): Promise<SyncDatabasePayload | null> {
  const idbData = await readFromIndexedDb();
  const lsData = loadLocalStorageSnapshot();

  if (idbData && lsData) {
    const idbTime = Date.parse(idbData.savedAt || '') || 0;
    const lsTime = Date.parse(lsData.savedAt || '') || 0;
    if (lsTime > idbTime) return lsData;
    if (idbTime > lsTime) return idbData;
    const idbScore = idbData.evaluados.length + idbData.simulacros.length;
    const lsScore = lsData.evaluados.length + lsData.simulacros.length;
    return lsScore > idbScore ? lsData : idbData;
  }
  return idbData || lsData;
}

async function saveDurableSnapshot(
  state: Partial<AppDatabaseState>,
  broadcast = true
): Promise<SyncDatabasePayload> {
  const normalized = normalizeSnapshot({
    ...state,
    savedAt: new Date().toISOString(),
  });
  saveLocalStorageSnapshot(normalized);
  await writeToIndexedDb(normalized);
  if (broadcast) {
    notifyCrossTabUpdate();
  }
  return normalized;
}

export async function flushPendingSimulacros(): Promise<number> {
  const pendingIds = readPendingSyncIds();
  if (pendingIds.length === 0) return 0;

  const snapshot = normalizeSnapshot(await loadDurableSnapshot());
  let uploadedCount = 0;

  for (const simId of pendingIds) {
    const sim = snapshot.simulacros.find((s) => s.id === simId);
    if (!sim) {
      removePendingSyncId(simId);
      continue;
    }
    const ev = snapshot.evaluados.find(
      (e) => normalizeId(e.id) === normalizeId(sim.evaluadoId)
    );
    try {
      const res = await fetch('/api/simulacros', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...sim,
          ...(ev ? {evaluadoSnapshot: ev} : {}),
        }),
      });
      if (res.ok) {
        removePendingSyncId(simId);
        uploadedCount += 1;
      }
    } catch {
      // Remain queued until next online/sync attempt
    }
  }

  return uploadedCount;
}

export async function fetchAppState(options?: {
  lightweight?: boolean;
  knownVersion?: number;
}): Promise<AppDatabaseState> {
  await flushPendingSimulacros().catch(() => 0);

  const localSnapshot = await loadDurableSnapshot();
  const hasPending = readPendingSyncIds().length > 0;

  if (
    options?.lightweight &&
    options.knownVersion !== undefined &&
    !hasPending &&
    localSnapshot
  ) {
    try {
      const verRes = await fetch('/api/state/version', {cache: 'no-store'});
      if (verRes.ok) {
        const verInfo = (await verRes.json()) as {
          version: number;
          updatedAt: string;
          evaluadosCount: number;
          simulacrosCount: number;
        };
        if (
          verInfo.version === options.knownVersion &&
          verInfo.evaluadosCount === localSnapshot.evaluados.length &&
          verInfo.simulacrosCount === localSnapshot.simulacros.length
        ) {
          return {
            ...localSnapshot,
            version: verInfo.version,
            updatedAt: verInfo.updatedAt,
          };
        }
        const stateRes = await fetch('/api/state', {cache: 'no-store'});
        if (stateRes.ok) {
          const data = (await stateRes.json()) as AppDatabaseState;
          const saved = await saveDurableSnapshot(data, false);
          return {...saved, version: data.version, updatedAt: data.updatedAt};
        }
      }
    } catch {
      return localSnapshot;
    }
  }

  const hasLocalData = Boolean(
    localSnapshot &&
      (localSnapshot.evaluados.length > 0 ||
        localSnapshot.simulacros.length > 0 ||
        Object.keys(localSnapshot.deletedEvaluados).length > 0 ||
        Object.keys(localSnapshot.deletedSimulacros).length > 0)
  );

  try {
    if (hasLocalData && localSnapshot) {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(localSnapshot),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Error al sincronizar registros con el servidor.');
      const merged = (await res.json()) as AppDatabaseState;
      const saved = await saveDurableSnapshot(merged, false);
      return {...saved, version: merged.version, updatedAt: merged.updatedAt};
    }

    const res = await fetch('/api/state', {cache: 'no-store'});
    if (!res.ok) throw new Error('Error al cargar el estado del servidor.');
    const data = (await res.json()) as AppDatabaseState;
    const saved = await saveDurableSnapshot(data, false);
    return {...saved, version: data.version, updatedAt: data.updatedAt};
  } catch (err) {
    if (localSnapshot) return localSnapshot;
    throw err;
  }
}

export interface CreateEvaluadoInput {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  cohort?: string;
  targetCargoId?: CargoId;
  notes?: string;
}

export async function createEvaluado(input: CreateEvaluadoInput): Promise<Evaluado> {
  const res = await fetch('/api/evaluados', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(input),
  });
  const payload = (await res.json()) as Evaluado & {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'No fue posible registrar al evaluado.');
  }

  const current = normalizeSnapshot(await loadDurableSnapshot());
  const cleanId = normalizeId(payload.id);
  const nextDeletedEvaluados = {...current.deletedEvaluados};
  delete nextDeletedEvaluados[cleanId];

  await saveDurableSnapshot({
    ...current,
    evaluados: [payload, ...current.evaluados.filter((e) => normalizeId(e.id) !== cleanId)],
    deletedEvaluados: nextDeletedEvaluados,
  });

  return payload;
}

export async function updateEvaluado(
  id: string,
  updates: Partial<
    Pick<Evaluado, 'fullName' | 'email' | 'phone' | 'cohort' | 'targetCargoId' | 'notes' | 'status'>
  >
): Promise<Evaluado> {
  const res = await fetch(`/api/evaluados/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(updates),
  });
  const payload = (await res.json()) as Evaluado & {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'No fue posible actualizar el registro.');
  }

  const current = normalizeSnapshot(await loadDurableSnapshot());
  const cleanId = normalizeId(payload.id);
  const exists = current.evaluados.some((e) => normalizeId(e.id) === cleanId);
  await saveDurableSnapshot({
    ...current,
    evaluados: exists
      ? current.evaluados.map((e) => (normalizeId(e.id) === cleanId ? payload : e))
      : [payload, ...current.evaluados],
  });

  return payload;
}

export async function deleteEvaluado(id: string): Promise<void> {
  const res = await fetch(`/api/evaluados/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as {error?: string};
    throw new Error(payload.error || 'No fue posible eliminar el evaluado.');
  }
  const result = (await res.json().catch(() => ({}))) as {deletedAt?: string};
  const deletedAt = result.deletedAt || new Date().toISOString();

  const current = normalizeSnapshot(await loadDurableSnapshot());
  const cleanId = normalizeId(id);
  const nextDeletedSims = {...current.deletedSimulacros};
  for (const sim of current.simulacros) {
    if (normalizeId(sim.evaluadoId) === cleanId) {
      nextDeletedSims[sim.id] = deletedAt;
    }
  }

  await saveDurableSnapshot({
    evaluados: current.evaluados.filter((e) => normalizeId(e.id) !== cleanId),
    simulacros: current.simulacros.filter((s) => normalizeId(s.evaluadoId) !== cleanId),
    deletedEvaluados: {
      ...current.deletedEvaluados,
      [cleanId]: deletedAt,
    },
    deletedSimulacros: nextDeletedSims,
  });
}

export async function resetEvaluadoAntiRepetitionHistory(id: string): Promise<Evaluado> {
  const res = await fetch(`/api/evaluados/${encodeURIComponent(id)}/history`, {
    method: 'DELETE',
  });
  const payload = (await res.json()) as Evaluado & {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'No fue posible borrar definitivamente el historial.');
  }

  const clearedAt = payload.historyClearedAt || new Date().toISOString();
  const current = normalizeSnapshot(await loadDurableSnapshot());
  const cleanId = normalizeId(id);
  const nextDeletedSims = {...current.deletedSimulacros};
  for (const sim of current.simulacros) {
    if (normalizeId(sim.evaluadoId) === cleanId) {
      nextDeletedSims[sim.id] = clearedAt;
    }
  }

  await saveDurableSnapshot({
    ...current,
    evaluados: current.evaluados.map((e) => (normalizeId(e.id) === cleanId ? payload : e)),
    simulacros: current.simulacros.filter((s) => normalizeId(s.evaluadoId) !== cleanId),
    deletedSimulacros: nextDeletedSims,
  });

  return payload;
}

export async function deleteSimulacroById(simId: string): Promise<void> {
  const res = await fetch(`/api/simulacros/${encodeURIComponent(simId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as {error?: string};
    throw new Error(payload.error || 'No fue posible eliminar el simulacro.');
  }
  const result = (await res.json().catch(() => ({}))) as {deletedAt?: string};
  const deletedAt = result.deletedAt || new Date().toISOString();

  const current = normalizeSnapshot(await loadDurableSnapshot());
  const targetSim = current.simulacros.find((s) => s.id === simId);
  const remainingSimulacros = current.simulacros.filter((s) => s.id !== simId);

  let updatedEvaluados = current.evaluados;
  if (targetSim) {
    const evId = normalizeId(targetSim.evaluadoId);
    const removedQIds = new Set(targetSim.items.map((it) => it.questionId));
    const remainingQIds = new Set<string>();
    const remainingFIds = new Set<string>();
    for (const s of remainingSimulacros) {
      if (normalizeId(s.evaluadoId) === evId) {
        for (const it of s.items) {
          remainingQIds.add(it.questionId);
          if (it.familyId) remainingFIds.add(it.familyId);
        }
      }
    }
    updatedEvaluados = current.evaluados.map((ev) =>
      normalizeId(ev.id) === evId
        ? {
            ...ev,
            seenQuestionIds: ev.seenQuestionIds.filter(
              (q) => !removedQIds.has(q) || remainingQIds.has(q)
            ),
            seenFamilyIds: ev.seenFamilyIds.filter((f) => remainingFIds.has(f)),
            updatedAt: deletedAt,
          }
        : ev
    );
  }

  await saveDurableSnapshot({
    ...current,
    evaluados: updatedEvaluados,
    simulacros: remainingSimulacros,
    deletedSimulacros: {
      ...current.deletedSimulacros,
      [simId]: deletedAt,
    },
  });
}

function buildLocalUpdatedEvaluado(
  base: Evaluado | undefined,
  simulacro: SimulacroRecord
): Evaluado {
  const now = new Date().toISOString();
  const seenQ = new Set(base?.seenQuestionIds || []);
  const seenF = [...(base?.seenFamilyIds || [])];
  for (const item of simulacro.items) {
    if (item.questionId) seenQ.add(item.questionId);
    if (item.familyId && !seenF.includes(item.familyId)) seenF.push(item.familyId);
  }
  return {
    id: normalizeId(base?.id || simulacro.evaluadoId),
    fullName: base?.fullName || `Evaluado ${simulacro.evaluadoId}`,
    email: base?.email || '',
    phone: base?.phone || '',
    cohort: base?.cohort || 'Cohorte 2026–2027',
    targetCargoId: simulacro.cargoId || base?.targetCargoId || 'DOCENTE_PRIMARIA',
    notes: base?.notes || '',
    status: base?.status || 'activo',
    createdAt: base?.createdAt || now,
    updatedAt: now,
    ...(base?.historyClearedAt ? {historyClearedAt: base.historyClearedAt} : {}),
    seenQuestionIds: Array.from(seenQ),
    seenFamilyIds: seenF,
  };
}

async function postSimulacroWithRetry(
  simulacro: SimulacroRecord,
  evaluadoSnapshot?: Evaluado
): Promise<{simulacro?: SimulacroRecord; evaluado?: Evaluado; ok: boolean}> {
  const delays = [0, 700, 1800];
  for (let i = 0; i < delays.length; i++) {
    if (delays[i] > 0) {
      await new Promise((resolve) => setTimeout(resolve, delays[i]));
    }
    try {
      const res = await fetch('/api/simulacros', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...simulacro,
          ...(evaluadoSnapshot ? {evaluadoSnapshot} : {}),
        }),
      });
      const rawText = await res.text();
      let payload: {simulacro?: SimulacroRecord; evaluado?: Evaluado; error?: string} = {};
      try {
        payload = rawText ? (JSON.parse(rawText) as typeof payload) : {};
      } catch {
        payload = {};
      }
      if (res.ok && payload.simulacro && payload.evaluado) {
        return {simulacro: payload.simulacro, evaluado: payload.evaluado, ok: true};
      }
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        return {ok: false};
      }
    } catch {
      // Retry transient network or Cloud Run cold start failure
    }
  }
  return {ok: false};
}

export async function persistSimulacro(
  simulacro: SimulacroRecord,
  evaluadoSnapshot?: Evaluado
): Promise<{simulacro: SimulacroRecord; evaluado: Evaluado; synced: boolean}> {
  const current = normalizeSnapshot(await loadDurableSnapshot());
  const fallbackEvaluado =
    evaluadoSnapshot ||
    current.evaluados.find((e) => normalizeId(e.id) === normalizeId(simulacro.evaluadoId));

  let savedSim = simulacro;
  let savedEvaluado = buildLocalUpdatedEvaluado(fallbackEvaluado, simulacro);
  let synced = false;

  const attempt = await postSimulacroWithRetry(simulacro, fallbackEvaluado);
  if (attempt.ok && attempt.simulacro && attempt.evaluado) {
    savedSim = attempt.simulacro;
    savedEvaluado = attempt.evaluado;
    synced = true;
    removePendingSyncId(savedSim.id);
  } else {
    addPendingSyncId(simulacro.id);
  }

  const cleanId = normalizeId(savedEvaluado.id);
  const nextDeletedSims = {...current.deletedSimulacros};
  delete nextDeletedSims[savedSim.id];
  const nextDeletedEvaluados = {...current.deletedEvaluados};
  delete nextDeletedEvaluados[cleanId];

  const evExists = current.evaluados.some((e) => normalizeId(e.id) === cleanId);
  const simExists = current.simulacros.some((s) => s.id === savedSim.id);

  await saveDurableSnapshot({
    evaluados: evExists
      ? current.evaluados.map((e) => (normalizeId(e.id) === cleanId ? savedEvaluado : e))
      : [savedEvaluado, ...current.evaluados],
    simulacros: simExists
      ? current.simulacros.map((s) => (s.id === savedSim.id ? savedSim : s))
      : [savedSim, ...current.simulacros],
    deletedEvaluados: nextDeletedEvaluados,
    deletedSimulacros: nextDeletedSims,
  });

  return {simulacro: savedSim, evaluado: savedEvaluado, synced};
}

export async function buildBackupJson(): Promise<string> {
  const state = await fetchAppState();
  const payload = {
    app: 'Entrenamiento Élite Carrera Docente 2026–2027 · Consultoría Miguel Sevilla',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    evaluados: state.evaluados,
    simulacros: state.simulacros,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importBackupJson(
  rawJson: string
): Promise<{addedEvaluados: number; addedSimulacros: number; state: AppDatabaseState}> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('El archivo seleccionado no tiene un formato JSON válido.');
  }

  const res = await fetch('/api/import', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(parsed),
  });
  const payload = (await res.json()) as {
    addedEvaluados: number;
    addedSimulacros: number;
    state: AppDatabaseState;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(payload.error || 'No fue posible importar el respaldo de registros.');
  }

  await saveDurableSnapshot(payload.state);
  return {
    addedEvaluados: payload.addedEvaluados,
    addedSimulacros: payload.addedSimulacros,
    state: payload.state,
  };
}
