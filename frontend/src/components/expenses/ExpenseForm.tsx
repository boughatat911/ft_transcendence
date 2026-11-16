"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type {
  CostCenter,
  Expense,
  ExpenseCategory,
  SplitPercentages,
} from "@/types/expense";
import {
  costBehaviorOptions,
  defaultCategories,
  defaultCostCenters,
  equipmentTypeOptions,
  paymentMethodOptions,
  paymentStatusOptions,
  purchaseKindOptions,
  vatRateOptions,
  yesNoOptions,
} from "@/data/expenseOptions";
import {
  buildAllocations,
  getSplitTotal,
  getToday,
  getVatAmount,
  roundMoney,
} from "@/lib/expenseHelpers";
import FormSection from "@/components/expenses/FormSection";
import CategoryPicker from "@/components/expenses/CategoryPicker";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";
import EquipmentFields from "@/components/expenses/EquipmentFields";
import CostAllocationFields from "@/components/expenses/CostAllocationFields";

type ExpenseFormProps = {
  onSave: (expense: Expense) => Promise<void>;
};

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] " +
  "focus:border-indigo-400 focus:outline-none";

export default function ExpenseForm({ onSave }: ExpenseFormProps) {
  const [saving, setSaving] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [categories, setCategories] = useState(defaultCategories);
  const [costCenters, setCostCenters] =
    useState<CostCenter[]>(defaultCostCenters);

  const [purchaseKind, setPurchaseKind] = useState("expense");
  const [categoryId, setCategoryId] = useState("");
  const [equipmentType, setEquipmentType] = useState("2355");
  const [usefulLife, setUsefulLife] = useState("5");

  const [amountHT, setAmountHT] = useState("");
  const [vatRate, setVatRate] = useState("20");
  const [vatDeductible, setVatDeductible] = useState("yes");

  const [date, setDate] = useState(getToday());
  const [paymentStatus, setPaymentStatus] = useState("paid");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [dueDate, setDueDate] = useState("");
  const [costBehavior, setCostBehavior] = useState("variable");

  const [chargeType, setChargeType] = useState("direct");
  const [directCenterId, setDirectCenterId] = useState("");
  const [percentages, setPercentages] = useState<SplitPercentages>({});

  const [receiptNumber, setReceiptNumber] = useState("");
  const [supplier, setSupplier] = useState("");
  const [note, setNote] = useState("");

  const [showDetails, setShowDetails] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isEquipment = purchaseKind === "equipment";
  const previewVat = getVatAmount(Number(amountHT), Number(vatRate));
  const previewTTC = roundMoney(Number(amountHT) + previewVat);
  const previewCost = vatDeductible === "yes" ? Number(amountHT) : previewTTC;
  const yearlyDepreciation =
    Number(usefulLife) > 0 ? roundMoney(previewCost / Number(usefulLife)) : 0;

  function handlePurchaseKindSelect(value: string) {
    setPurchaseKind(value);
  }

  function handleCategorySelect(category: ExpenseCategory) {
    setCategoryId(category.id);
    setVatRate(String(category.defaultVatRate));
    setCostBehavior(category.defaultBehavior);
  }

  function handleAddCategory(name: string) {
    const newCategory: ExpenseCategory = {
      id: `custom-${Date.now()}`,
      name: name,
      icon: "🏷️",
      accountCode: "618",
      defaultVatRate: 20,
      defaultBehavior: "variable",
    };
    setCategories([...categories, newCategory]);
    handleCategorySelect(newCategory);
  }

  function handleEquipmentTypeSelect(value: string) {
    setEquipmentType(value);
  }

  function handleUsefulLifeChange(e: ChangeEvent<HTMLInputElement>) {
    setUsefulLife(e.target.value);
  }

  function handleAmountChange(e: ChangeEvent<HTMLInputElement>) {
    setAmountHT(e.target.value);
  }

  function handleVatRateSelect(value: string) {
    setVatRate(value);
  }

  function handleVatDeductibleSelect(value: string) {
    setVatDeductible(value);
  }

  function handleDateChange(e: ChangeEvent<HTMLInputElement>) {
    setDate(e.target.value);
  }

  function handlePaymentStatusSelect(value: string) {
    setPaymentStatus(value);
  }

  function handlePaymentMethodSelect(value: string) {
    setPaymentMethod(value);
  }

  function handleDueDateChange(e: ChangeEvent<HTMLInputElement>) {
    setDueDate(e.target.value);
  }

  function handleCostBehaviorSelect(value: string) {
    setCostBehavior(value);
  }

  function handleChargeTypeSelect(value: string) {
    setChargeType(value);
  }

  function handleDirectCenterSelect(value: string) {
    setDirectCenterId(value);
  }

  function handlePercentChange(centerId: string, value: string) {
    setPercentages({ ...percentages, [centerId]: value });
  }

  function handleAddCenter(name: string) {
    const newCenter: CostCenter = { id: `center-${Date.now()}`, name: name };
    setCostCenters([...costCenters, newCenter]);
  }

  function handleReceiptNumberChange(e: ChangeEvent<HTMLInputElement>) {
    setReceiptNumber(e.target.value);
  }

  function handleSupplierChange(e: ChangeEvent<HTMLInputElement>) {
    setSupplier(e.target.value);
  }

  function handleNoteChange(e: ChangeEvent<HTMLInputElement>) {
    setNote(e.target.value);
  }

  function handleToggleDetails() {
    setShowDetails(!showDetails);
  }

  function showError(message: string) {
    setErrorMessage(message);
    setSuccessMessage("");
  }

  function resetForm() {
    setPurchaseKind("expense");
    setCategoryId("");
    setEquipmentType("2355");
    setUsefulLife("5");
    setAmountHT("");
    setVatRate("20");
    setVatDeductible("yes");
    setDate(getToday());
    setPaymentStatus("paid");
    setPaymentMethod("cash");
    setDueDate("");
    setCostBehavior("variable");
    setChargeType("direct");
    setDirectCenterId("");
    setReceiptNumber("");
    setSupplier("");
    setNote("");
    setShowDetails(false);
    setErrorMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const category = categories.find((item) => item.id === categoryId);
    const equipmentOption = equipmentTypeOptions.find(
      (item) => item.value === equipmentType,
    );
    const amount = Number(amountHT);
    const years = Number(usefulLife);
    const splitTotal = getSplitTotal(percentages, costCenters);

    if (!isEquipment && !category) {
      showError("Choose what you paid for.");
      return;
    }
    if (isEquipment && years <= 0) {
      showError("Enter how many years you will use this equipment.");
      return;
    }
    if (amount <= 0) {
      showError("Enter an amount greater than 0.");
      return;
    }
    if (paymentStatus === "unpaid" && dueDate === "") {
      showError("Choose the date you must pay before.");
      return;
    }
    if (chargeType === "direct" && directCenterId === "") {
      showError("Choose the activity this cost is for.");
      return;
    }
    if (chargeType === "indirect" && splitTotal !== 100) {
      showError(`The split must total 100% (now ${splitTotal}%).`);
      return;
    }

    let categoryName = "Equipment";
    let accountCode = equipmentType;
    if (isEquipment && equipmentOption) {
      categoryName = equipmentOption.label;
    }
    if (!isEquipment && category) {
      categoryName = category.name;
      accountCode = category.accountCode;
    }

    const rate = Number(vatRate);
    const vatAmount = getVatAmount(amount, rate);
    const amountTTC = roundMoney(amount + vatAmount);
    const isVatDeductible = vatDeductible === "yes";
    const costAmount = isVatDeductible ? amount : amountTTC;

    const newExpense: Expense = {
      id: requestId || crypto.randomUUID(),
      date: date,
      receiptNumber: receiptNumber,
      supplier: supplier,
      note: note,
      isEquipment: isEquipment,
      usefulLifeYears: isEquipment ? years : 0,
      categoryName: categoryName,
      accountCode: accountCode,
      amountHT: amount,
      vatRate: rate,
      vatAmount: vatAmount,
      amountTTC: amountTTC,
      vatDeductible: isVatDeductible,
      costAmount: costAmount,
      paymentStatus: paymentStatus,
      paymentMethod: paymentMethod,
      dueDate: paymentStatus === "unpaid" ? dueDate : date,
      costBehavior: isEquipment ? "fixed" : costBehavior,
      chargeType: chargeType,
      allocations: buildAllocations(
        chargeType,
        directCenterId,
        percentages,
        costCenters,
        costAmount,
      ),
    };

    setRequestId(newExpense.id);
    setSaving(true);
    try {
      await onSave(newExpense);
      resetForm();
      setRequestId("");
      setSuccessMessage(
        `Saved: ${newExpense.categoryName} — ${newExpense.amountTTC} MAD`,
      );
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Unable to save expense",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setRequestId("")}
      className="space-y-6 rounded-[14px] border border-slate-200 bg-white p-5 shadow-card"
    >
      <fieldset disabled={saving} className="space-y-6">
        <h3 className="text-[15px] font-semibold text-slate-900">
          Add an expense
        </h3>

        <FormSection title="What did you pay for?">
          <ChoiceGroup
            options={purchaseKindOptions}
            selectedValue={purchaseKind}
            onSelect={handlePurchaseKindSelect}
          />
          {isEquipment ? (
            <EquipmentFields
              equipmentType={equipmentType}
              onEquipmentTypeSelect={handleEquipmentTypeSelect}
              usefulLife={usefulLife}
              onUsefulLifeChange={handleUsefulLifeChange}
              yearlyDepreciation={yearlyDepreciation}
            />
          ) : (
            <CategoryPicker
              categories={categories}
              selectedId={categoryId}
              onSelect={handleCategorySelect}
              onAdd={handleAddCategory}
            />
          )}
        </FormSection>

        <FormSection
          title="How much?"
          hint="Amount without VAT (HT), then the VAT rate."
        >
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              value={amountHT}
              onChange={handleAmountChange}
              placeholder="0.00"
              className={inputClass}
            />
            <span className="text-[13px] text-slate-500">MAD</span>
          </div>
          <ChoiceGroup
            options={vatRateOptions}
            selectedValue={vatRate}
            onSelect={handleVatRateSelect}
          />
          <p className="text-[13px] text-slate-600">
            VAT: {previewVat} MAD ·{" "}
            <span className="font-semibold">Total TTC: {previewTTC} MAD</span>
          </p>
        </FormSection>

        <FormSection title="When?">
          <input
            type="date"
            value={date}
            onChange={handleDateChange}
            className={inputClass}
          />
        </FormSection>

        <FormSection title="Is it paid?">
          <ChoiceGroup
            options={paymentStatusOptions}
            selectedValue={paymentStatus}
            onSelect={handlePaymentStatusSelect}
          />
          <p className="pt-1 text-xs text-slate-500">How?</p>
          <ChoiceGroup
            options={paymentMethodOptions}
            selectedValue={paymentMethod}
            onSelect={handlePaymentMethodSelect}
          />
          {paymentStatus === "unpaid" && (
            <div className="space-y-1 pt-1">
              <p className="text-xs text-slate-500">Pay before:</p>
              <input
                type="date"
                value={dueDate}
                onChange={handleDueDateChange}
                className={inputClass}
              />
            </div>
          )}
        </FormSection>

        {!isEquipment && (
          <FormSection title="What kind of cost is it?">
            <ChoiceGroup
              options={costBehaviorOptions}
              selectedValue={costBehavior}
              onSelect={handleCostBehaviorSelect}
            />
          </FormSection>
        )}

        <FormSection
          title="Who is this cost for?"
          hint="Which activity of your shop uses it."
        >
          <CostAllocationFields
            costCenters={costCenters}
            chargeType={chargeType}
            onChargeTypeSelect={handleChargeTypeSelect}
            directCenterId={directCenterId}
            onDirectCenterSelect={handleDirectCenterSelect}
            percentages={percentages}
            onPercentChange={handlePercentChange}
            onAddCenter={handleAddCenter}
            costAmount={previewCost}
          />
        </FormSection>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleToggleDetails}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-900"
          >
            {showDetails ? "▾ Hide details" : "▸ More details (optional)"}
          </button>
          {showDetails && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={handleReceiptNumberChange}
                  placeholder="Receipt / invoice n°"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={supplier}
                  onChange={handleSupplierChange}
                  placeholder="Supplier (e.g. Lydec)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={note}
                  onChange={handleNoteChange}
                  placeholder="Note (e.g. Rent November)"
                  className={inputClass}
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  Can you recover this VAT? (deductible)
                </p>
                <ChoiceGroup
                  options={yesNoOptions}
                  selectedValue={vatDeductible}
                  onSelect={handleVatDeductibleSelect}
                />
              </div>
            </div>
          )}
        </div>

        {errorMessage && (
          <p className="text-[13px] font-medium text-red-600">{errorMessage}</p>
        )}
        {successMessage && (
          <p className="text-[13px] font-medium text-emerald-600">
            ✓ {successMessage}
          </p>
        )}
        <button
          type="submit"
          className="h-10 w-full rounded-lg bg-indigo-600 text-[13.5px] font-semibold text-white hover:bg-indigo-700"
        >
          Save expense
        </button>
        {saving && <p role="status">Saving expense...</p>}
      </fieldset>
    </form>
  );
}
