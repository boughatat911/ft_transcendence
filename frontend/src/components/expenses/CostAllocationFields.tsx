import type { ChoiceOption, CostCenter, SplitPercentages } from "@/types/expense";
import { chargeTypeOptions } from "@/data/expenseOptions";
import { getPercent, getSplitTotal, roundMoney } from "@/lib/expenseHelpers";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";
import SplitRow from "@/components/expenses/SplitRow";
import AddOptionInput from "@/components/expenses/AddOptionInput";

type CostAllocationFieldsProps = {
  costCenters: CostCenter[];
  chargeType: string;
  onChargeTypeSelect: (value: string) => void;
  directCenterId: string;
  onDirectCenterSelect: (value: string) => void;
  percentages: SplitPercentages;
  onPercentChange: (centerId: string, value: string) => void;
  onAddCenter: (name: string) => void;
  costAmount: number;
};

export default function CostAllocationFields({
  costCenters,
  chargeType,
  onChargeTypeSelect,
  directCenterId,
  onDirectCenterSelect,
  percentages,
  onPercentChange,
  onAddCenter,
  costAmount,
}: CostAllocationFieldsProps) {
  const centerOptions: ChoiceOption[] = costCenters.map((center) => ({
    value: center.id,
    label: center.name,
  }));

  const splitTotal = getSplitTotal(percentages, costCenters);
  const isSplitComplete = splitTotal === 100;

  return (
    <div className="space-y-3">
      <ChoiceGroup options={chargeTypeOptions} selectedValue={chargeType} onSelect={onChargeTypeSelect} />

      {chargeType === "direct" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Which activity?</p>
          <ChoiceGroup
            options={centerOptions}
            selectedValue={directCenterId}
            onSelect={onDirectCenterSelect}
          />
        </div>
      )}

      {chargeType === "indirect" && (
        <div className="space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Split the cost (total must be 100%)</p>
          {costCenters.map((center) => (
            <SplitRow
              key={center.id}
              center={center}
              percentage={percentages[center.id] || ""}
              amount={roundMoney((costAmount * getPercent(percentages, center.id)) / 100)}
              onPercentChange={onPercentChange}
            />
          ))}
          <p
            className={
              isSplitComplete
                ? "text-[13px] font-medium text-emerald-600"
                : "text-[13px] font-medium text-amber-600"
            }
          >
            Total: {splitTotal}%
          </p>
        </div>
      )}

      {chargeType === "excluded" && (
        <p className="text-[13px] text-slate-500">
          This amount stays in general accounting but is not counted in the cost of your activities.
        </p>
      )}

      {chargeType !== "excluded" && (
        <AddOptionInput
          buttonLabel="+ Add an activity"
          placeholder="e.g. Delivery, Workshop"
          onAdd={onAddCenter}
        />
      )}
    </div>
  );
}
