import { MATCHES_STORAGE_KEY } from "./matches";
import { STATS_STORAGE_KEY } from "./persistence";
import { PROGRESS_STORAGE_KEY } from "./progress";
import { REVIEWS_STORAGE_KEY } from "./questionReviews";

/** Tudo o que o jogo guarda no navegador. Um backup é a cópia literal dessas chaves. */
const KEYS = [STATS_STORAGE_KEY, MATCHES_STORAGE_KEY, REVIEWS_STORAGE_KEY, PROGRESS_STORAGE_KEY] as const;
const BACKUP_APP = "magistrivia";
const BACKUP_VERSION = 1;

export interface BackupFile {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  data: Partial<Record<(typeof KEYS)[number], unknown>>;
}

export interface BackupSummary {
  matches: number;
  answered: number;
  reviews: number;
  exportedAt: string;
}

function readKey(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function createBackup(): BackupFile {
  const data: BackupFile["data"] = {};
  for (const key of KEYS) {
    const value = readKey(key);
    if (value !== undefined) data[key] = value;
  }
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}

export function downloadBackup(): void {
  const backup = createBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `magistrivia-backup-${backup.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Valida o arquivo e devolve o backup, ou lança um Error com mensagem para o jogador. */
export function parseBackup(text: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("O arquivo não é um backup válido do Magistrivia.");
  }
  if (!isObject(parsed) || parsed.app !== BACKUP_APP || !isObject(parsed.data)) {
    throw new Error("O arquivo não é um backup válido do Magistrivia.");
  }
  if (parsed.version !== BACKUP_VERSION) {
    throw new Error("Este backup foi criado por uma versão diferente do jogo.");
  }
  const data = parsed.data;
  const stats = data[STATS_STORAGE_KEY];
  if (stats !== undefined && (!isObject(stats) || typeof stats.totalAnswered !== "number")) {
    throw new Error("O backup está incompleto ou corrompido (estatísticas).");
  }
  const progress = data[PROGRESS_STORAGE_KEY];
  if (progress !== undefined && (!isObject(progress) || typeof progress.xp !== "number" || typeof progress.coins !== "number")) {
    throw new Error("O backup está incompleto ou corrompido (nível e Honorários).");
  }
  for (const key of [MATCHES_STORAGE_KEY, REVIEWS_STORAGE_KEY]) {
    if (data[key] !== undefined && !Array.isArray(data[key])) {
      throw new Error("O backup está incompleto ou corrompido (partidas ou revisões).");
    }
  }
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "",
    data: Object.fromEntries(KEYS.filter(k => data[k] !== undefined).map(k => [k, data[k]])),
  };
}

export function summarizeBackup(backup: BackupFile): BackupSummary {
  const stats = backup.data[STATS_STORAGE_KEY];
  const matches = backup.data[MATCHES_STORAGE_KEY];
  const reviews = backup.data[REVIEWS_STORAGE_KEY];
  return {
    matches: Array.isArray(matches) ? matches.length : 0,
    answered: isObject(stats) && typeof stats.totalAnswered === "number" ? stats.totalAnswered : 0,
    reviews: Array.isArray(reviews) ? reviews.length : 0,
    exportedAt: backup.exportedAt,
  };
}

/** Substitui todo o progresso local pelo do backup. Chaves ausentes no backup são apagadas. */
export function restoreBackup(backup: BackupFile): boolean {
  let previous: (string | null)[];
  try {
    previous = KEYS.map(key => localStorage.getItem(key));
  } catch {
    return false;
  }
  try {
    for (const key of KEYS) {
      const value = backup.data[key];
      if (value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    }
    return true;
  } catch {
    // Falhou no meio (ex.: cota cheia): devolve o progresso anterior intacto.
    KEYS.forEach((key, i) => {
      try {
        const value = previous[i];
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch { /* sem como recuperar */ }
    });
    return false;
  }
}
