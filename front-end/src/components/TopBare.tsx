import { Search, Bell } from "lucide-react";

export default function TopBare() {
  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center gap-3.5 border-b border-slate-200 bg-white px-[22px]">
      {/* search */}
      <div className="relative max-w-[380px] flex-1">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search products, orders, employees…"
          className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-[13px] outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white"
        />
      </div>

      <div className="ml-auto flex items-center gap-[9px]">
        {/* language switch (static for now) */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button className="cursor-pointer rounded-md bg-white px-[9px] py-[5px] text-[11.5px] font-semibold text-indigo-700 shadow-card">EN</button>
          <button className="cursor-pointer rounded-md px-[9px] py-[5px] text-[11.5px] font-semibold text-slate-500">FR</button>
          <button className="cursor-pointer rounded-md px-[9px] py-[5px] text-[11.5px] font-semibold text-slate-500">ع</button>
        </div>

        {/* notifications */}
        <button className="cursor-pointer relative flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-100" title="Notifications">
          <Bell className="h-4 w-4 text-slate-700" strokeWidth={1.8} />
          <span className="absolute right-[7px] top-1.5 h-[7px] w-[7px] rounded-full border-2 border-white bg-red-600" />
        </button>

        {/* avatar */}
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-[10.5px] font-semibold text-white">
          ST
        </div>
      </div>
    </header>
  );
}