"use client";
import { Download, FileUp } from "lucide-react";
import { useRef, useState } from "react";
import { Button, Modal } from "@/components/ui";
import { api } from "@/lib/client";
import { IMPORT_TEMPLATE } from "@/lib/csv";

type Result = { imported: number; duplicates: number; problems: { row: number; reason: string }[]; problemCount: number };

export function ImportModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function close() { setFile(null); setResult(null); setError(""); onClose(); }

  async function run() {
    if (!file) return;
    setBusy(true); setError("");
    const csv = await file.text();
    const res = await api<Result>("/api/guests/import", "POST", { csv });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setResult(res.data);
    if (res.data.imported) onDone();
  }

  const template = `data:text/csv;charset=utf-8,${encodeURIComponent(IMPORT_TEMPLATE)}`;

  return (
    <Modal open={open} onClose={close} title="Import guests from CSV">
      {result ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <strong>{result.imported}</strong> guest{result.imported === 1 ? "" : "s"} imported
            {result.duplicates > 0 && <> · {result.duplicates} duplicate{result.duplicates === 1 ? "" : "s"} skipped</>}
            {result.problemCount > 0 && <> · {result.problemCount} row{result.problemCount === 1 ? "" : "s"} need attention</>}
          </div>
          {result.problems.length > 0 && (
            <ul className="max-h-48 space-y-1 overflow-auto rounded-xl border border-line bg-white p-3 text-sm">
              {result.problems.map((p) => <li key={p.row}><span className="text-ink-mute">Row {p.row}:</span> {p.reason}</li>)}
            </ul>
          )}
          <div className="flex justify-end"><Button onClick={close}>Done</Button></div>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-ink-soft">Upload a CSV with a <code className="rounded bg-ivory-deep px-1">name</code> column. Optional: family, category, phone, email, seats, plus_one. Phone numbers are normalised to +91 format.</p>
          <a href={template} download="guest-import-template.csv" className="inline-flex items-center gap-2 text-sm font-medium text-gold-dark underline-offset-4 hover:underline"><Download className="h-4 w-4" />Download template</a>
          <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong bg-white px-6 py-10 text-sm text-ink-soft transition hover:border-gold hover:bg-gold-wash">
            <FileUp className="h-6 w-6 text-gold-dark" strokeWidth={1.5} />
            {file ? <span className="font-medium text-ink">{file.name}</span> : "Choose a .csv file"}
          </button>
          <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(""); }} />
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={close}>Cancel</Button><Button disabled={!file} loading={busy} onClick={run}>Import guests</Button></div>
        </div>
      )}
    </Modal>
  );
}
