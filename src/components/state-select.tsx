import { GST_STATES } from "@/lib/gst";

const OPTIONS = Object.entries(GST_STATES).sort((a, b) => a[1].localeCompare(b[1]));

/** Indian states and union territories with their GST codes. */
export function StateSelect({ id, value, onChange, invalid, placeholder = "Choose a state" }: { id: string; value: string; onChange: (code: string) => void; invalid?: boolean; placeholder?: string }) {
  return (
    <select id={id} className={`input ${invalid ? "input-error" : ""}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {OPTIONS.map(([code, name]) => <option key={code} value={code}>{name} ({code})</option>)}
    </select>
  );
}
