import type { ChangeEvent } from "react";
import { equipmentTypeOptions } from "@/data/expenseOptions";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";

type EquipmentFieldsProps = {
  equipmentType: string;
  onEquipmentTypeSelect: (value: string) => void;
  usefulLife: string;
  onUsefulLifeChange: (e: ChangeEvent<HTMLInputElement>) => void;
  depreciationRate: string;
  onDepreciationRateChange: (e: ChangeEvent<HTMLInputElement>) => void;
  yearlyDepreciation: number;
};

export default function EquipmentFields({
  equipmentType,
  onEquipmentTypeSelect,
  usefulLife,
  onUsefulLifeChange,
  depreciationRate,
  onDepreciationRateChange,
  yearlyDepreciation,
}: EquipmentFieldsProps) {
  return (
    <div className="space-y-3">
      <p className="rounded-lg bg-sky-50 px-3 py-2.5 text-[13px] text-sky-800">
        Equipment is not an expense: it is an <strong>asset</strong> (immobilisation). Its cost is
        spread over the years you use it (amortissement).
      </p>

      <p className="text-xs text-slate-500">What kind of equipment?</p>
      <ChoiceGroup
        options={equipmentTypeOptions}
        selectedValue={equipmentType}
        onSelect={onEquipmentTypeSelect}
      />

      <p className="text-xs text-slate-500">How many years will you use it?</p>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="1"
          step="1"
          value={usefulLife}
          onChange={onUsefulLifeChange}
          className="h-10 w-24 rounded-lg border border-slate-200 px-3 text-[13.5px]"
        />
        <span className="text-[13px] text-slate-500">years</span>
      </div>

      <p className="text-xs text-slate-500">
        Or a yearly rate (optional, e.g. 15 %). If you fill it, it replaces the years.
      </p>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={depreciationRate}
          onChange={onDepreciationRateChange}
          placeholder="—"
          className="h-10 w-24 rounded-lg border border-slate-200 px-3 text-[13.5px]"
        />
        <span className="text-[13px] text-slate-500">% per year</span>
      </div>

      {yearlyDepreciation > 0 && (
        <p className="text-[13px] text-slate-600">
          About <span className="font-semibold">{yearlyDepreciation} MAD</span> of cost per year.
        </p>
      )}
    </div>
  );
}
