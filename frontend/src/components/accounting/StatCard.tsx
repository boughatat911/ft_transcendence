type StatCardProps = {
  title: string;
  value: string;
  hint: string;
};

export default function StatCard({ title, value, hint }: StatCardProps) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white p-4 shadow-card">
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <p className="mt-1.5 text-[20px] font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}
