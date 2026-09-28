import { useRef, useState } from "react";
import { downloadBackup, parseBackup, restoreBackup, summarizeBackup, type BackupFile } from "../game/backup";
import "./BackupPanel.css";

type Status = { kind: "idle" } | { kind: "error"; message: string } | { kind: "exported" } | { kind: "confirm"; backup: BackupFile };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function BackupPanel() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const fileInput = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    downloadBackup();
    setStatus({ kind: "exported" });
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setStatus({ kind: "confirm", backup: parseBackup(await file.text()) });
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "Não foi possível ler o arquivo." });
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const handleRestore = (backup: BackupFile) => {
    if (restoreBackup(backup)) window.location.reload();
    else setStatus({ kind: "error", message: "Não foi possível gravar o backup neste navegador. Seu progresso atual foi mantido." });
  };

  const summary = status.kind === "confirm" ? summarizeBackup(status.backup) : null;
  const exportedOn = summary?.exportedAt ? new Date(summary.exportedAt).toLocaleDateString("pt-BR") : null;

  return (
    <section className="backup-panel" aria-labelledby="backup-title">
      <div className="backup-copy">
        <span className="dashboard-eyebrow">SEU PROGRESSO</span>
        <h2 id="backup-title">Guarde uma cópia</h2>
        <p>Partidas, estatísticas e questões salvas ficam só neste navegador. Exporte um backup para não perder nada ou para continuar em outro aparelho.</p>
      </div>
      <div className="backup-actions">
        <button type="button" className="backup-btn" onClick={handleExport}>↓ Exportar backup</button>
        <button type="button" className="backup-btn" onClick={() => fileInput.current?.click()}>↑ Importar backup</button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={e => void handleFile(e.target.files?.[0])} />
      </div>
      <div className="backup-status" role="status" aria-live="polite">
        {status.kind === "exported" && <p className="backup-note">Backup baixado. Guarde o arquivo em um lugar seguro.</p>}
        {status.kind === "error" && <p className="backup-note backup-note-error">{status.message}</p>}
        {status.kind === "confirm" && summary && (
          <div className="backup-confirm">
            <p>
              Este backup{exportedOn && <> de <strong>{exportedOn}</strong></>} tem {plural(summary.matches, "partida", "partidas")}, {plural(summary.answered, "questão respondida", "questões respondidas")} e {plural(summary.reviews, "questão salva", "questões salvas")}.
              {" "}<strong>Ele vai substituir todo o progresso atual deste navegador.</strong>
            </p>
            <div className="backup-confirm-actions">
              <button type="button" className="backup-btn backup-btn-danger" onClick={() => handleRestore(status.backup)}>Substituir progresso</button>
              <button type="button" className="backup-btn" onClick={() => setStatus({ kind: "idle" })}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
