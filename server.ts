import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '.data');
const DB_FILE = path.join(DATA_DIR, 'consultoria_sevilla_db.json');
const DB_BACKUP_FILE = path.join(DATA_DIR, 'consultoria_sevilla_db.backup.json');

let dbVersion = 1;
let lastUpdatedAt = new Date().toISOString();
const sseClients = new Set<express.Response>();

function broadcastDbUpdate(): void {
  dbVersion += 1;
  lastUpdatedAt = new Date().toISOString();
  const payload = JSON.stringify({version: dbVersion, updatedAt: lastUpdatedAt});
  for (const client of sseClients) {
    try {
      client.write(`event: db-updated\ndata: ${payload}\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}

interface ServerEvaluado {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cohort: string;
  targetCargoId: string;
  notes: string;
  status: 'activo' | 'inactivo';
  createdAt: string;
  updatedAt: string;
  profileUpdatedAt?: string;
  historyClearedAt?: string;
  seenQuestionIds: string[];
  seenFamilyIds: string[];
}

interface ServerSimulacro {
  id: string;
  evaluadoId: string;
  cargoId: string;
  cargoTitle: string;
  cargoCategory: string;
  thresholdScore: number;
  questionCount: number;
  testFocus?: string;
  testFocusLabel?: string;
  difficultyMode?: string;
  difficultyLabel?: string;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  score: number;
  correctCount: number;
  passed: boolean;
  axisBreakdown: Array<{
    axis: string;
    label: string;
    total: number;
    correct: number;
    percentage: number;
  }>;
  levelBreakdown?: unknown[];
  items: Array<{
    questionId: string;
    familyId: string;
    axis: string;
    difficulty?: string;
    cognitiveLevel: string;
    isParametric: boolean;
    stimulus: unknown;
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    selectedIndex: number | null;
    flagged: boolean;
    explanation: unknown;
    normativeRef: string;
  }>;
}

interface ServerDatabaseState {
  evaluados: ServerEvaluado[];
  simulacros: ServerSimulacro[];
  deletedEvaluados: Record<string, string>;
  deletedSimulacros: Record<string, string>;
}

function normalizeId(value: string): string {
  return value.trim().replace(/\s+/g, '');
}

function parseIsoTime(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function uniqueStrings(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function normalizeEvaluado(raw: Partial<ServerEvaluado>): ServerEvaluado | null {
  const id = normalizeId(String(raw?.id || ''));
  const fullName = String(raw?.fullName || '').trim();
  if (!id || !fullName) return null;
  const nowIso = new Date().toISOString();
  const createdAt = typeof raw.createdAt === 'string' && parseIsoTime(raw.createdAt) > 0
    ? raw.createdAt
    : nowIso;
  const updatedAt = typeof raw.updatedAt === 'string' && parseIsoTime(raw.updatedAt) > 0
    ? raw.updatedAt
    : createdAt;

  return {
    id,
    fullName,
    email: String(raw.email || '').trim(),
    phone: String(raw.phone || '').trim(),
    cohort: String(raw.cohort || 'Cohorte 2026–2027').trim(),
    targetCargoId: String(raw.targetCargoId || 'DOCENTE_PRIMARIA'),
    notes: String(raw.notes || '').trim(),
    status: raw.status === 'inactivo' ? 'inactivo' : 'activo',
    createdAt,
    updatedAt,
    ...(typeof raw.profileUpdatedAt === 'string' && parseIsoTime(raw.profileUpdatedAt) > 0
      ? {profileUpdatedAt: raw.profileUpdatedAt}
      : {}),
    ...(typeof raw.historyClearedAt === 'string' && parseIsoTime(raw.historyClearedAt) > 0
      ? {historyClearedAt: raw.historyClearedAt}
      : {}),
    seenQuestionIds: uniqueStrings(raw.seenQuestionIds),
    seenFamilyIds: uniqueStrings(raw.seenFamilyIds),
  };
}

function normalizeDatabaseState(raw: Partial<ServerDatabaseState>): ServerDatabaseState {
  const evaluadoMap = new Map<string, ServerEvaluado>();
  for (const item of Array.isArray(raw?.evaluados) ? raw.evaluados : []) {
    const ev = normalizeEvaluado(item);
    if (!ev) continue;
    const prev = evaluadoMap.get(ev.id);
    if (!prev || parseIsoTime(ev.updatedAt) >= parseIsoTime(prev.updatedAt)) {
      evaluadoMap.set(ev.id, ev);
    }
  }

  const simMap = new Map<string, ServerSimulacro>();
  for (const s of Array.isArray(raw?.simulacros) ? raw.simulacros : []) {
    if (!s || typeof s.id !== 'string' || !s.id.trim() || !s.evaluadoId) continue;
    const normSim: ServerSimulacro = {
      ...s,
      id: s.id.trim(),
      evaluadoId: normalizeId(String(s.evaluadoId)),
      items: Array.isArray(s.items) ? s.items : [],
      axisBreakdown: Array.isArray(s.axisBreakdown) ? s.axisBreakdown : [],
    };
    const prev = simMap.get(normSim.id);
    if (!prev || (normSim.items.length >= prev.items.length)) {
      simMap.set(normSim.id, normSim);
    }
  }

  const deletedEvaluados: Record<string, string> = {};
  if (raw?.deletedEvaluados && typeof raw.deletedEvaluados === 'object') {
    for (const [k, v] of Object.entries(raw.deletedEvaluados)) {
      const nk = normalizeId(k);
      if (nk && typeof v === 'string' && parseIsoTime(v) > 0) {
        deletedEvaluados[nk] = v;
      }
    }
  }

  const deletedSimulacros: Record<string, string> = {};
  if (raw?.deletedSimulacros && typeof raw.deletedSimulacros === 'object') {
    for (const [k, v] of Object.entries(raw.deletedSimulacros)) {
      const nk = k.trim();
      if (nk && typeof v === 'string' && parseIsoTime(v) > 0) {
        deletedSimulacros[nk] = v;
      }
    }
  }

  return {
    evaluados: Array.from(evaluadoMap.values()),
    simulacros: Array.from(simMap.values()),
    deletedEvaluados,
    deletedSimulacros,
  };
}

function createInitialSeed(): ServerDatabaseState {
  // Deterministic fixed baseline timestamps so future container restarts never outrank user edits or deletions
  return {
    evaluados: [
      {
        id: '1098765432',
        fullName: 'Laura Camila Restrepo Gómez',
        email: 'laura.restrepo@docentes.edu.co',
        phone: '3104589210',
        cohort: 'Cohorte 2026-I · ETC Antioquia',
        targetCargoId: 'DOCENTE_PRIMARIA',
        notes: 'Fuerte en comprensión literal; reforzar inferencia crítica y tasas proporcionales.',
        status: 'activo',
        createdAt: '2026-01-15T12:00:00.000Z',
        updatedAt: '2026-02-05T12:00:00.000Z',
        seenQuestionIds: [
          'LC-EST-01',
          'LC-EST-02',
          'RC-EST-01',
          'RC-EST-02',
          'CC-EST-01',
          'LC-EST-03',
          'LC-EST-04',
          'RC-EST-03',
          'RC-EST-04',
          'PG-EST-01',
        ],
        seenFamilyIds: [
          'FAM-LC-EVALUACION',
          'FAM-LC-POLITICA-ED',
          'FAM-RC-PONDERACION',
          'FAM-RC-TASA-DESERCION',
          'FAM-CC-LEY1620',
          'FAM-LC-EPISTEMOLOGIA',
          'FAM-LC-DATOS-PISA',
          'FAM-RC-PRESUPUESTO-SGP',
          'FAM-RC-PROBABILIDAD-OPEC',
          'FAM-PG-DECRETO1290',
        ],
      },
      {
        id: '1045678901',
        fullName: 'Carlos Andrés Mendoza Ortiz',
        email: 'cmendoza.directivo@educacion.co',
        phone: '3157723409',
        cohort: 'Cohorte 2026-I · Directivos Nacional',
        targetCargoId: 'DIRECTIVO_RECTOR',
        notes: 'Aspirante a Rector. Meta: consolidar puntaje superior a 75,00 en prueba eliminatoria.',
        status: 'activo',
        createdAt: '2026-01-18T12:00:00.000Z',
        updatedAt: '2026-02-04T12:00:00.000Z',
        seenQuestionIds: ['LC-EST-05', 'LC-EST-06', 'RC-EST-05', 'RC-EST-06', 'PG-DIR-01'],
        seenFamilyIds: [
          'FAM-LC-AUTONOMIA',
          'FAM-LC-TEXTO-JURIDICO',
          'FAM-RC-SUFICIENCIA',
          'FAM-RC-COHORTES',
          'FAM-PG-GUIA34',
        ],
      },
      {
        id: '79845123',
        fullName: 'Diana Marcela Quintero Peña',
        email: 'diana.quintero@matematicas.edu.co',
        phone: '3008914421',
        cohort: 'Cohorte 2026-II · ETC Valle del Cauca',
        targetCargoId: 'DOCENTE_MATEMATICAS',
        notes: 'Nueva inscripción. Pendiente primer diagnóstico completo de 15 preguntas.',
        status: 'activo',
        createdAt: '2026-02-01T12:00:00.000Z',
        updatedAt: '2026-02-01T12:00:00.000Z',
        seenQuestionIds: [],
        seenFamilyIds: [],
      },
    ],
    simulacros: [
      {
        id: 'SIM-SEED-1001',
        evaluadoId: '1098765432',
        cargoId: 'DOCENTE_PRIMARIA',
        cargoTitle: 'Docente de Aula – Educación Básica Primaria',
        cargoCategory: 'DOCENTE_AULA',
        thresholdScore: 60,
        questionCount: 5,
        startedAt: '2026-01-25T15:00:00.000Z',
        completedAt: '2026-01-25T15:12:25.000Z',
        durationSeconds: 745,
        score: 60.0,
        correctCount: 3,
        passed: true,
        axisBreakdown: [
          {axis: 'lectura_critica', label: 'Lectura Crítica', total: 2, correct: 1, percentage: 50},
          {axis: 'razonamiento_cuantitativo', label: 'Razonamiento Cuantitativo', total: 2, correct: 1, percentage: 50},
          {axis: 'competencias_ciudadanas', label: 'Competencias Ciudadanas y Blandas', total: 1, correct: 1, percentage: 100},
        ],
        items: [],
      },
      {
        id: 'SIM-SEED-1002',
        evaluadoId: '1098765432',
        cargoId: 'DOCENTE_PRIMARIA',
        cargoTitle: 'Docente de Aula – Educación Básica Primaria',
        cargoCategory: 'DOCENTE_AULA',
        thresholdScore: 60,
        questionCount: 5,
        startedAt: '2026-02-05T15:00:00.000Z',
        completedAt: '2026-02-05T15:11:22.000Z',
        durationSeconds: 682,
        score: 80.0,
        correctCount: 4,
        passed: true,
        axisBreakdown: [
          {axis: 'lectura_critica', label: 'Lectura Crítica', total: 2, correct: 2, percentage: 100},
          {axis: 'razonamiento_cuantitativo', label: 'Razonamiento Cuantitativo', total: 2, correct: 1, percentage: 50},
          {axis: 'pedagogia_gestion', label: 'Pedagogía y Gestión Normativa', total: 1, correct: 1, percentage: 100},
        ],
        items: [],
      },
      {
        id: 'SIM-SEED-2001',
        evaluadoId: '1045678901',
        cargoId: 'DIRECTIVO_RECTOR',
        cargoTitle: 'Directivo Docente – Rector',
        cargoCategory: 'DIRECTIVO_DOCENTE',
        thresholdScore: 70,
        questionCount: 5,
        startedAt: '2026-02-04T16:00:00.000Z',
        completedAt: '2026-02-04T16:13:30.000Z',
        durationSeconds: 810,
        score: 80.0,
        correctCount: 4,
        passed: true,
        axisBreakdown: [
          {axis: 'lectura_critica', label: 'Lectura Crítica', total: 2, correct: 2, percentage: 100},
          {axis: 'razonamiento_cuantitativo', label: 'Razonamiento Cuantitativo', total: 2, correct: 1, percentage: 50},
          {axis: 'pedagogia_gestion', label: 'Pedagogía y Gestión Normativa', total: 1, correct: 1, percentage: 100},
        ],
        items: [],
      },
    ],
    deletedEvaluados: {},
    deletedSimulacros: {},
  };
}

function tryReadDatabaseFile(filePath: string): ServerDatabaseState | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (!raw.trim()) return null;
    const parsed = JSON.parse(raw) as Partial<ServerDatabaseState>;
    if (!Array.isArray(parsed.evaluados) || !Array.isArray(parsed.simulacros)) {
      return null;
    }
    return normalizeDatabaseState(parsed);
  } catch {
    return null;
  }
}

function ensureDatabase(): ServerDatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }

  const primary = tryReadDatabaseFile(DB_FILE);
  if (primary) {
    return primary;
  }

  // If primary existed but was corrupt, preserve it before attempting recovery
  if (fs.existsSync(DB_FILE)) {
    try {
      const corruptCopy = path.join(DATA_DIR, `consultoria_sevilla_db.corrupt.${Date.now()}.json`);
      fs.copyFileSync(DB_FILE, corruptCopy);
    } catch {
      // Ignore diagnostic copy failure
    }
  }

  const backup = tryReadDatabaseFile(DB_BACKUP_FILE);
  if (backup) {
    saveDatabase(backup);
    return backup;
  }

  const initial = createInitialSeed();
  saveDatabase(initial);
  return initial;
}

function saveDatabase(state: ServerDatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const normalized = normalizeDatabaseState(state);
  if (fs.existsSync(DB_FILE) && tryReadDatabaseFile(DB_FILE)) {
    try {
      fs.copyFileSync(DB_FILE, DB_BACKUP_FILE);
    } catch {
      // Proceed with atomic primary write
    }
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(normalized, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
  broadcastDbUpdate();
}

function mergeTimestampMaps(
  a: Record<string, string>,
  b: Record<string, string>,
  normalizeKeys: boolean
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const src of [a, b]) {
    for (const [rawKey, ts] of Object.entries(src || {})) {
      const key = normalizeKeys ? normalizeId(rawKey) : rawKey.trim();
      if (!key || !ts) continue;
      if (!out[key] || parseIsoTime(ts) > parseIsoTime(out[key])) {
        out[key] = ts;
      }
    }
  }
  return out;
}

function mergeDatabaseStates(
  serverDb: ServerDatabaseState,
  incomingRaw: Partial<ServerDatabaseState>,
  options?: {respectIncomingDeletions?: boolean}
): ServerDatabaseState {
  const incoming = normalizeDatabaseState(incomingRaw);
  const respectDeletions = options?.respectIncomingDeletions !== false;

  const deletedEvaluados = respectDeletions
    ? mergeTimestampMaps(serverDb.deletedEvaluados, incoming.deletedEvaluados, true)
    : {...serverDb.deletedEvaluados};

  const deletedSimulacros = respectDeletions
    ? mergeTimestampMaps(serverDb.deletedSimulacros, incoming.deletedSimulacros, false)
    : {...serverDb.deletedSimulacros};

  const serverEvMap = new Map(serverDb.evaluados.map((e) => [normalizeId(e.id), e]));
  const clientEvMap = new Map(incoming.evaluados.map((e) => [normalizeId(e.id), e]));
  const allEvIds = new Set([...serverEvMap.keys(), ...clientEvMap.keys()]);

  const mergedEvaluados: ServerEvaluado[] = [];
  for (const id of allEvIds) {
    const sEv = serverEvMap.get(id);
    const cEv = clientEvMap.get(id);
    const deletedMs = parseIsoTime(deletedEvaluados[id]);
    const sTime = sEv ? Math.max(parseIsoTime(sEv.updatedAt), parseIsoTime(sEv.createdAt)) : 0;
    const cTime = cEv ? Math.max(parseIsoTime(cEv.updatedAt), parseIsoTime(cEv.createdAt)) : 0;

    if (deletedMs > 0 && deletedMs >= Math.max(sTime, cTime)) {
      continue;
    }

    if (sEv && !cEv) {
      mergedEvaluados.push(sEv);
      continue;
    }
    if (!sEv && cEv) {
      mergedEvaluados.push(cEv);
      continue;
    }
    if (sEv && cEv) {
      const sProfileMs = parseIsoTime(sEv.profileUpdatedAt || sEv.createdAt);
      const cProfileMs = parseIsoTime(cEv.profileUpdatedAt || cEv.createdAt);
      const newerMeta = cProfileMs > sProfileMs ? cEv : sEv;
      const profileUpdatedAt =
        Math.max(sProfileMs, cProfileMs) > 0
          ? new Date(Math.max(sProfileMs, cProfileMs)).toISOString()
          : undefined;
      const clearedServerMs = parseIsoTime(sEv.historyClearedAt);
      const clearedClientMs = parseIsoTime(cEv.historyClearedAt);
      const maxClearedMs = Math.max(clearedServerMs, clearedClientMs);
      const historyClearedAt =
        maxClearedMs > 0
          ? clearedClientMs >= clearedServerMs
            ? cEv.historyClearedAt
            : sEv.historyClearedAt
          : undefined;

      const seenQSet = new Set<string>();
      const seenFSet = new Set<string>();

      if (maxClearedMs === 0 || parseIsoTime(sEv.updatedAt) > maxClearedMs || clearedServerMs === maxClearedMs) {
        sEv.seenQuestionIds.forEach((q) => seenQSet.add(q));
        sEv.seenFamilyIds.forEach((f) => seenFSet.add(f));
      }
      if (maxClearedMs === 0 || parseIsoTime(cEv.updatedAt) > maxClearedMs || clearedClientMs === maxClearedMs) {
        cEv.seenQuestionIds.forEach((q) => seenQSet.add(q));
        cEv.seenFamilyIds.forEach((f) => seenFSet.add(f));
      }

      const createdAt =
        parseIsoTime(sEv.createdAt) > 0 &&
        (parseIsoTime(cEv.createdAt) === 0 || parseIsoTime(sEv.createdAt) <= parseIsoTime(cEv.createdAt))
          ? sEv.createdAt
          : cEv.createdAt;
      const updatedAt = parseIsoTime(cEv.updatedAt) > parseIsoTime(sEv.updatedAt) ? cEv.updatedAt : sEv.updatedAt;

      mergedEvaluados.push({
        ...newerMeta,
        id,
        createdAt,
        updatedAt,
        ...(profileUpdatedAt ? {profileUpdatedAt} : {}),
        ...(historyClearedAt ? {historyClearedAt} : {}),
        seenQuestionIds: Array.from(seenQSet),
        seenFamilyIds: Array.from(seenFSet),
      });
    }
  }

  // Sort evaluados with newest created/updated preserving intuitive order
  mergedEvaluados.sort((a, b) => parseIsoTime(b.createdAt) - parseIsoTime(a.createdAt));

  const mergedEvById = new Map(mergedEvaluados.map((e) => [e.id, e]));

  const simMap = new Map<string, ServerSimulacro>();
  for (const s of [...serverDb.simulacros, ...incoming.simulacros]) {
    const prev = simMap.get(s.id);
    if (!prev || s.items.length > prev.items.length || parseIsoTime(s.completedAt) > parseIsoTime(prev.completedAt)) {
      simMap.set(s.id, s);
    }
  }

  const mergedSimulacros: ServerSimulacro[] = [];
  for (const sim of simMap.values()) {
    const parentEv = mergedEvById.get(normalizeId(sim.evaluadoId));
    if (!parentEv) continue;

    const simCompletedMs = parseIsoTime(sim.completedAt);
    const simDeletedMs = parseIsoTime(deletedSimulacros[sim.id]);
    if (simDeletedMs > 0 && simDeletedMs >= simCompletedMs) continue;

    const evClearedMs = parseIsoTime(parentEv.historyClearedAt);
    if (evClearedMs > 0 && evClearedMs >= simCompletedMs) continue;

    mergedSimulacros.push(sim);

    // Ensure seenQuestionIds/seenFamilyIds include all surviving simulacro items
    for (const it of sim.items) {
      if (it.questionId && !parentEv.seenQuestionIds.includes(it.questionId)) {
        parentEv.seenQuestionIds.push(it.questionId);
      }
      if (it.familyId && !parentEv.seenFamilyIds.includes(it.familyId)) {
        parentEv.seenFamilyIds.push(it.familyId);
      }
    }
  }

  mergedSimulacros.sort((a, b) => parseIsoTime(b.completedAt) - parseIsoTime(a.completedAt));

  return {
    evaluados: mergedEvaluados,
    simulacros: mergedSimulacros,
    deletedEvaluados,
    deletedSimulacros,
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({limit: '16mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true, service: 'consultoria-miguel-sevilla', version: dbVersion, updatedAt: lastUpdatedAt});
  });

  app.get('/api/state/version', (_req, res) => {
    const db = ensureDatabase();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      version: dbVersion,
      updatedAt: lastUpdatedAt,
      evaluadosCount: db.evaluados.length,
      simulacrosCount: db.simulacros.length,
    });
  });

  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(
      `event: connected\ndata: ${JSON.stringify({version: dbVersion, updatedAt: lastUpdatedAt})}\n\n`
    );

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.get('/api/state', (_req, res) => {
    const db = ensureDatabase();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ...db,
      version: dbVersion,
      updatedAt: lastUpdatedAt,
    });
  });

  app.post('/api/sync', (req, res) => {
    const serverDb = ensureDatabase();
    const incoming = (req.body || {}) as Partial<ServerDatabaseState>;
    const merged = mergeDatabaseStates(serverDb, incoming, {respectIncomingDeletions: true});

    if (JSON.stringify(serverDb) !== JSON.stringify(merged)) {
      saveDatabase(merged);
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ...merged,
      version: dbVersion,
      updatedAt: lastUpdatedAt,
    });
  });

  app.post('/api/import', (req, res) => {
    const serverDb = ensureDatabase();
    const incoming = (req.body || {}) as Partial<ServerDatabaseState>;
    if (!Array.isArray(incoming.evaluados)) {
      res.status(400).json({error: 'El archivo de respaldo no contiene una lista válida de evaluados.'});
      return;
    }

    const beforeEvIds = new Set(serverDb.evaluados.map((e) => normalizeId(e.id)));
    const beforeSimIds = new Set(serverDb.simulacros.map((s) => s.id));

    const merged = mergeDatabaseStates(serverDb, incoming, {respectIncomingDeletions: false});
    saveDatabase(merged);

    const addedEvaluados = merged.evaluados.filter((e) => !beforeEvIds.has(normalizeId(e.id))).length;
    const addedSimulacros = merged.simulacros.filter((s) => !beforeSimIds.has(s.id)).length;

    res.json({
      addedEvaluados,
      addedSimulacros,
      state: merged,
    });
  });

  app.post('/api/evaluados', (req, res) => {
    const db = ensureDatabase();
    const body = req.body as Partial<ServerEvaluado>;
    const cleanId = normalizeId(String(body.id || ''));
    const fullName = String(body.fullName || '').trim();

    if (!cleanId || cleanId.length < 4) {
      res.status(400).json({error: 'El número de identificación debe tener al menos 4 caracteres válidos.'});
      return;
    }
    if (!fullName || fullName.length < 3) {
      res.status(400).json({error: 'El nombre completo del evaluado es obligatorio.'});
      return;
    }

    const exists = db.evaluados.some((ev) => normalizeId(ev.id) === cleanId);
    if (exists) {
      res.status(409).json({
        error: `Ya existe un evaluado registrado con el número de identificación ${cleanId}.`,
      });
      return;
    }

    const now = new Date().toISOString();
    const newEvaluado: ServerEvaluado = {
      id: cleanId,
      fullName,
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim(),
      cohort: String(body.cohort || 'Cohorte 2026–2027').trim(),
      targetCargoId: String(body.targetCargoId || 'DOCENTE_PRIMARIA'),
      notes: String(body.notes || '').trim(),
      status: body.status === 'inactivo' ? 'inactivo' : 'activo',
      createdAt: now,
      updatedAt: now,
      profileUpdatedAt: now,
      seenQuestionIds: [],
      seenFamilyIds: [],
    };

    delete db.deletedEvaluados[cleanId];
    db.evaluados.unshift(newEvaluado);
    saveDatabase(db);
    res.status(201).json(newEvaluado);
  });

  app.patch('/api/evaluados/:id', (req, res) => {
    const db = ensureDatabase();
    const targetId = normalizeId(req.params.id);
    const index = db.evaluados.findIndex((ev) => normalizeId(ev.id) === targetId);
    if (index === -1) {
      res.status(404).json({error: 'Evaluado no encontrado.'});
      return;
    }

    const existing = db.evaluados[index];
    const body = req.body as Partial<ServerEvaluado>;

    const now = new Date().toISOString();
    const updated: ServerEvaluado = {
      ...existing,
      fullName: body.fullName !== undefined ? String(body.fullName).trim() || existing.fullName : existing.fullName,
      email: body.email !== undefined ? String(body.email).trim() : existing.email,
      phone: body.phone !== undefined ? String(body.phone).trim() : existing.phone,
      cohort: body.cohort !== undefined ? String(body.cohort).trim() : existing.cohort,
      targetCargoId: body.targetCargoId !== undefined ? String(body.targetCargoId) : existing.targetCargoId,
      notes: body.notes !== undefined ? String(body.notes).trim() : existing.notes,
      status: body.status === 'inactivo' ? 'inactivo' : body.status === 'activo' ? 'activo' : existing.status,
      profileUpdatedAt: now,
      updatedAt: now,
    };

    db.evaluados[index] = updated;
    saveDatabase(db);
    res.json(updated);
  });

  app.delete('/api/evaluados/:id', (req, res) => {
    const db = ensureDatabase();
    const targetId = normalizeId(req.params.id);
    const beforeCount = db.evaluados.length;
    db.evaluados = db.evaluados.filter((ev) => normalizeId(ev.id) !== targetId);

    if (db.evaluados.length === beforeCount) {
      res.status(404).json({error: 'Evaluado no encontrado.'});
      return;
    }

    const now = new Date().toISOString();
    db.deletedEvaluados[targetId] = now;
    for (const s of db.simulacros) {
      if (normalizeId(s.evaluadoId) === targetId) {
        db.deletedSimulacros[s.id] = now;
      }
    }
    db.simulacros = db.simulacros.filter((s) => normalizeId(s.evaluadoId) !== targetId);
    saveDatabase(db);
    res.json({deleted: true, id: targetId, deletedAt: now});
  });

  const clearEvaluadoHistoryHandler = (req: express.Request, res: express.Response) => {
    const db = ensureDatabase();
    const targetId = normalizeId(String(req.params.id || ''));
    const index = db.evaluados.findIndex((ev) => normalizeId(ev.id) === targetId);
    if (index === -1) {
      res.status(404).json({error: 'Evaluado no encontrado.'});
      return;
    }

    const now = new Date().toISOString();
    for (const s of db.simulacros) {
      if (normalizeId(s.evaluadoId) === targetId) {
        db.deletedSimulacros[s.id] = now;
      }
    }
    db.simulacros = db.simulacros.filter((s) => normalizeId(s.evaluadoId) !== targetId);
    db.evaluados[index] = {
      ...db.evaluados[index],
      seenQuestionIds: [],
      seenFamilyIds: [],
      historyClearedAt: now,
      updatedAt: now,
    };
    saveDatabase(db);
    res.json(db.evaluados[index]);
  };

  app.post('/api/evaluados/:id/reset-history', clearEvaluadoHistoryHandler);
  app.delete('/api/evaluados/:id/history', clearEvaluadoHistoryHandler);

  app.delete('/api/simulacros/:simId', (req, res) => {
    const db = ensureDatabase();
    const simId = String(req.params.simId || '').trim();
    const targetSim = db.simulacros.find((s) => s.id === simId);
    if (!targetSim) {
      res.status(404).json({error: 'Simulacro no encontrado.'});
      return;
    }

    const now = new Date().toISOString();
    const evId = normalizeId(targetSim.evaluadoId);
    db.deletedSimulacros[simId] = now;
    db.simulacros = db.simulacros.filter((s) => s.id !== simId);

    const evIndex = db.evaluados.findIndex((ev) => normalizeId(ev.id) === evId);
    if (evIndex !== -1) {
      const removedQIds = new Set(targetSim.items.map((it) => it.questionId));
      const remainingSimQIds = new Set<string>();
      const remainingFamilyIds = new Set<string>();

      for (const s of db.simulacros) {
        if (normalizeId(s.evaluadoId) === evId) {
          for (const it of s.items) {
            remainingSimQIds.add(it.questionId);
            if (it.familyId) remainingFamilyIds.add(it.familyId);
          }
        }
      }

      const ev = db.evaluados[evIndex];
      db.evaluados[evIndex] = {
        ...ev,
        seenQuestionIds: ev.seenQuestionIds.filter(
          (qId) => !removedQIds.has(qId) || remainingSimQIds.has(qId)
        ),
        seenFamilyIds: ev.seenFamilyIds.filter((fId) => remainingFamilyIds.has(fId)),
        updatedAt: now,
      };
    }

    saveDatabase(db);
    res.json({deleted: true, id: simId, deletedAt: now});
  });

  app.post('/api/simulacros', (req, res) => {
    const db = ensureDatabase();
    const body = req.body as ServerSimulacro & {evaluadoSnapshot?: Partial<ServerEvaluado>};
    const {evaluadoSnapshot, ...rawSimulacro} = body;

    if (!rawSimulacro || !rawSimulacro.evaluadoId || !Array.isArray(rawSimulacro.items)) {
      res.status(400).json({error: 'Datos de simulacro incompletos.'});
      return;
    }

    const targetId = normalizeId(String(rawSimulacro.evaluadoId));
    const simulacro: ServerSimulacro = {
      ...rawSimulacro,
      id: String(rawSimulacro.id || `SIM-${Date.now()}`).trim(),
      evaluadoId: targetId,
      completedAt:
        typeof rawSimulacro.completedAt === 'string' && parseIsoTime(rawSimulacro.completedAt) > 0
          ? rawSimulacro.completedAt
          : new Date().toISOString(),
      items: Array.isArray(rawSimulacro.items) ? rawSimulacro.items : [],
      axisBreakdown: Array.isArray(rawSimulacro.axisBreakdown) ? rawSimulacro.axisBreakdown : [],
    };

    let evIndex = db.evaluados.findIndex((ev) => normalizeId(ev.id) === targetId);

    // Recover evaluado automatically if server restarted mid-simulacro (e.g. Cloud Run cold start)
    if (evIndex === -1 && evaluadoSnapshot) {
      const restored = normalizeEvaluado({...evaluadoSnapshot, id: targetId});
      if (restored) {
        const deletedMs = parseIsoTime(db.deletedEvaluados[targetId]);
        if (deletedMs === 0 || parseIsoTime(restored.updatedAt) > deletedMs) {
          delete db.deletedEvaluados[targetId];
          db.evaluados.unshift(restored);
          evIndex = 0;
        }
      }
    }

    if (evIndex === -1) {
      res.status(404).json({error: 'El evaluado no existe en el registro.'});
      return;
    }

    const existingIndex = db.simulacros.findIndex((s) => s.id === simulacro.id);
    if (existingIndex === -1) {
      delete db.deletedSimulacros[simulacro.id];
      db.simulacros.unshift(simulacro);
    } else if (simulacro.items.length > db.simulacros[existingIndex].items.length) {
      db.simulacros[existingIndex] = simulacro;
    }

    const ev = db.evaluados[evIndex];
    const seenQSet = new Set(ev.seenQuestionIds);
    const seenFList = [...ev.seenFamilyIds];

    for (const item of simulacro.items) {
      if (item.questionId) {
        seenQSet.add(item.questionId);
      }
      if (item.familyId && !seenFList.includes(item.familyId)) {
        seenFList.push(item.familyId);
      }
    }

    db.evaluados[evIndex] = {
      ...ev,
      targetCargoId: simulacro.cargoId || ev.targetCargoId,
      seenQuestionIds: Array.from(seenQSet),
      seenFamilyIds: seenFList,
      updatedAt: new Date().toISOString(),
    };

    saveDatabase(db);
    res.status(201).json({
      simulacro,
      evaluado: db.evaluados[evIndex],
      version: dbVersion,
      updatedAt: lastUpdatedAt,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Consultoría Miguel Sevilla server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
