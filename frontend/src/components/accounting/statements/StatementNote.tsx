type StatementNoteProps = {
  isProvisional: boolean;
  note: string;
};

// Tells if the statement is official (stock counted on 31 Dec) or provisional.
export default function StatementNote({ isProvisional, note }: StatementNoteProps) {
  const boxClass = isProvisional
    ? "border-amber-200 bg-amber-50 text-amber-800"
    : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <p className={`rounded-lg border px-4 py-2.5 text-[13px] ${boxClass}`}>
      <span className="font-semibold">{isProvisional ? "Provisional" : "Official"}</span> · {note}
    </p>
  );
}
