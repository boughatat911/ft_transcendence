'use client';

import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type {
    ApiCostCenter,
    ApiExpenseCategory,
    ApiSupplier,
    CostCenter,
    Expense,
    ExpenseCategory,
    SplitPercentages,
    Supplier
} from '@/types/expense';
import { getApiBase } from '@/utils/api';
import {
    costBehaviorOptions,
    defaultCategories,
    paymentMethodOptions,
    paymentStatusOptions,
    purchaseKindOptions,
    vatRateOptions,
    yesNoOptions
} from '@/data/expenseOptions';
import {
    buildAllocationInputs,
    getSplitTotal,
    getToday,
    getEmptyFormValues,
    getFormValuesFromExpense,
    getVatAmount,
    roundMoney,
    toExpense
} from '@/lib/expenseHelpers';
import FormSection from '@/components/expenses/FormSection';
import CategoryPicker from '@/components/expenses/CategoryPicker';
import ChoiceGroup from '@/components/expenses/ChoiceGroup';
import EquipmentFields from '@/components/expenses/EquipmentFields';
import CostAllocationFields from '@/components/expenses/CostAllocationFields';
import AddOptionInput from '@/components/expenses/AddOptionInput';
import { useToast } from '@/components/ui/ToastProvider';

type ExpenseFormProps = {
    editingExpense: Expense | null;
    onSave: (expense: Expense) => void;
    onCancelEdit: () => void;
};

const inputClass =
    'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] ' +
    'focus:border-indigo-400 focus:outline-none';

function getCategoryIcon(name: string) {
    for (const category of defaultCategories) {
        if (category.name === name) {
            return category.icon;
        }
    }
    return '🏷️';
}

export default function ExpenseForm({ editingExpense, onSave, onCancelEdit }: ExpenseFormProps) {
    const isEditing = editingExpense !== null;
    const start = isEditing ? getFormValuesFromExpense(editingExpense) : getEmptyFormValues();

    const [categories, setCategories] = useState<ExpenseCategory[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);

    const [purchaseKind, setPurchaseKind] = useState(start.purchaseKind);
    const [categoryId, setCategoryId] = useState(start.categoryId);
    const [equipmentType, setEquipmentType] = useState(start.equipmentType);
    const [usefulLife, setUsefulLife] = useState(start.usefulLife);
    const [depreciationRate, setDepreciationRate] = useState(start.depreciationRate);

    const [amountHT, setAmountHT] = useState(start.amountHT);
    const [vatRate, setVatRate] = useState(start.vatRate);
    const [vatDeductible, setVatDeductible] = useState(start.vatDeductible);

    const [date, setDate] = useState(start.date);
    const [paymentStatus, setPaymentStatus] = useState(start.paymentStatus);
    const [paymentMethod, setPaymentMethod] = useState(start.paymentMethod);
    const [dueDate, setDueDate] = useState(start.dueDate);
    const [costBehavior, setCostBehavior] = useState(start.costBehavior);

    const [chargeType, setChargeType] = useState(start.chargeType);
    const [directCenterId, setDirectCenterId] = useState(start.directCenterId);
    const [percentages, setPercentages] = useState<SplitPercentages>(start.percentages);

    const [receiptNumber, setReceiptNumber] = useState(start.receiptNumber);
    const [supplierId, setSupplierId] = useState(start.supplierId);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [note, setNote] = useState(start.note);

    const [showDetails, setShowDetails] = useState(
        start.receiptNumber !== '' || start.supplierId !== '' || start.note !== ''
    );
    const [errorMessage, setErrorMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    // NEW CONCEPT: useEffect   runs code after the form appears on screen; the empty [] means "only once".
    useEffect(() => {
        async function loadCategories() {
            try {
                // NEW CONCEPT: fetch with credentials "include"   asks the backend and sends the login cookie with the request.
                const response = await fetch(`${getApiBase()}/expenses/categories`, {
                    credentials: 'include'
                });
                if (!response.ok) {
                    setErrorMessage('Could not load your categories.');
                    return;
                }
                const data: ApiExpenseCategory[] = await response.json();
                const loaded = data.map((category) => ({
                    ...category,
                    id: String(category.id),
                    icon: getCategoryIcon(category.name)
                }));
                setCategories(loaded);
            } catch {
                setErrorMessage('The server is not reachable.');
            }
        }

        async function loadCostCenters() {
            try {
                const response = await fetch(`${getApiBase()}/expenses/cost-centers`, {
                    credentials: 'include'
                });
                if (!response.ok) {
                    setErrorMessage('Could not load your activities.');
                    return;
                }
                const data: ApiCostCenter[] = await response.json();
                const loaded = data.map((center) => ({
                    id: String(center.id),
                    name: center.name
                }));
                setCostCenters(loaded);
            } catch {
                setErrorMessage('The server is not reachable.');
            }
        }

        async function loadSuppliers() {
            try {
                const response = await fetch(`${getApiBase()}/expenses/suppliers`, {
                    credentials: 'include'
                });
                if (!response.ok) {
                    setErrorMessage('Could not load your suppliers.');
                    return;
                }
                const data: ApiSupplier[] = await response.json();
                const loaded = data.map((supplier) => ({
                    id: String(supplier.id),
                    name: supplier.name
                }));
                setSuppliers(loaded);
            } catch {
                setErrorMessage('The server is not reachable.');
            }
        }

        loadCategories();
        loadCostCenters();
        loadSuppliers();
    }, []);

    const isEquipment = purchaseKind === 'equipment';

    let saveLabel = isEditing ? 'Save changes' : 'Save expense';
    if (isSaving) {
        saveLabel = 'Saving...';
    }
    const previewVat = getVatAmount(Number(amountHT), Number(vatRate));
    const previewTTC = roundMoney(Number(amountHT) + previewVat);
    const previewCost = vatDeductible === 'yes' ? Number(amountHT) : previewTTC;
    // With a rate (e.g. 15 %), the yearly cost is cost × rate ÷ 100; otherwise cost ÷ years.
    let yearlyDepreciation = 0;
    if (Number(depreciationRate) > 0) {
        yearlyDepreciation = roundMoney((previewCost * Number(depreciationRate)) / 100);
    } else if (Number(usefulLife) > 0) {
        yearlyDepreciation = roundMoney(previewCost / Number(usefulLife));
    }

    function handlePurchaseKindSelect(value: string) {
        setPurchaseKind(value);
    }

    function handleCategorySelect(category: ExpenseCategory) {
        setCategoryId(category.id);
        setVatRate(String(category.defaultVatRate));
        setCostBehavior(category.defaultBehavior);
    }

    async function handleAddCategory(name: string, accountCode: string, vatRate: number, behavior: string) {
        try {
            // NEW CONCEPT: fetch with method "POST"   sends data to the backend; body is the data turned into JSON text.
            const response = await fetch(`${getApiBase()}/expenses/categories`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    accountCode: accountCode,
                    defaultVatRate: vatRate,
                    defaultBehavior: behavior
                })
            });
            if (response.status === 409) {
                showError('This category already exists.');
                return;
            }
            if (!response.ok) {
                showError('Could not add the category.');
                return;
            }
            const saved: ApiExpenseCategory = await response.json();
            const newCategory: ExpenseCategory = {
                ...saved,
                id: String(saved.id),
                icon: getCategoryIcon(saved.name)
            };
            setCategories([...categories, newCategory]);
            handleCategorySelect(newCategory);
            setErrorMessage('');
        } catch {
            showError('The server is not reachable.');
        }
    }

    function handleEquipmentTypeSelect(value: string) {
        setEquipmentType(value);
    }

    function handleUsefulLifeChange(e: ChangeEvent<HTMLInputElement>) {
        setUsefulLife(e.target.value);
    }

    function handleDepreciationRateChange(e: ChangeEvent<HTMLInputElement>) {
        setDepreciationRate(e.target.value);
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

    async function handleAddCenter(name: string) {
        try {
            const response = await fetch(`${getApiBase()}/expenses/cost-centers`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name })
            });
            if (response.status === 409) {
                showError('This activity already exists.');
                return;
            }
            if (!response.ok) {
                showError('Could not add the activity.');
                return;
            }
            const saved: ApiCostCenter = await response.json();
            const newCenter: CostCenter = { id: String(saved.id), name: saved.name };
            setCostCenters([...costCenters, newCenter]);
            setErrorMessage('');
        } catch {
            showError('The server is not reachable.');
        }
    }

    async function handleAddSupplier(name: string) {
        try {
            const response = await fetch(`${getApiBase()}/purchases/suppliers`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name })
            });
            if (!response.ok) {
                const problem = await response.json();
                if (Array.isArray(problem.message)) {
                    showError(problem.message.join(' '));
                    return;
                }
                showError(problem.message || 'Could not add the supplier.');
                return;
            }
            const data: { supplier: ApiSupplier } = await response.json();
            const newSupplier: Supplier = { id: String(data.supplier.id), name: data.supplier.name };
            setSuppliers([...suppliers, newSupplier]);
            setSupplierId(newSupplier.id);
            setErrorMessage('');
        } catch {
            showError('The server is not reachable.');
        }
    }

    function handleReceiptNumberChange(e: ChangeEvent<HTMLInputElement>) {
        setReceiptNumber(e.target.value);
    }

    function handleSupplierChange(e: ChangeEvent<HTMLSelectElement>) {
        setSupplierId(e.target.value);
    }

    function handleNoteChange(e: ChangeEvent<HTMLInputElement>) {
        setNote(e.target.value);
    }

    function handleToggleDetails() {
        setShowDetails(!showDetails);
    }

    function showError(message: string) {
        setErrorMessage(message);
    }

    function resetForm() {
        setPurchaseKind('expense');
        setCategoryId('');
        setEquipmentType('2355');
        setUsefulLife('5');
        setAmountHT('');
        setVatRate('20');
        setVatDeductible('yes');
        setDate(getToday());
        setPaymentStatus('paid');
        setPaymentMethod('cash');
        setDueDate('');
        setCostBehavior('variable');
        setChargeType('direct');
        setDirectCenterId('');
        setReceiptNumber('');
        setSupplierId('');
        setNote('');
        setShowDetails(false);
        setErrorMessage('');
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const category = categories.find((item) => item.id === categoryId);
        const amount = Number(amountHT);
        const years = Number(usefulLife);
        const rate = Number(depreciationRate);
        const splitTotal = getSplitTotal(percentages, costCenters);

        if (!isEquipment && !category) {
            showError('Choose what you paid for.');
            return;
        }
        if (isEquipment && years <= 0 && rate <= 0) {
            showError('Enter how many years you will use this equipment, or a yearly rate (%).');
            return;
        }
        if (isEquipment && rate > 100) {
            showError('The yearly rate cannot be more than 100%.');
            return;
        }
        if (amount <= 0) {
            showError('Enter an amount greater than 0.');
            return;
        }
        if (vatDeductible === '') {
            showError('Say if you can recover this VAT.');
            return;
        }
        if (paymentStatus === 'unpaid' && dueDate === '') {
            showError('Choose the date you must pay before.');
            return;
        }
        if (chargeType === 'direct' && directCenterId === '') {
            showError('Choose the activity this cost is for.');
            return;
        }
        if (chargeType === 'indirect' && splitTotal !== 100) {
            showError(`The split must total 100% (now ${splitTotal}%).`);
            return;
        }

        setIsSaving(true);
        try {
            const url = isEditing ? `${getApiBase()}/expenses/${editingExpense.id}` : `${getApiBase()}/expenses`;
            const response = await fetch(url, {
                method: isEditing ? 'PATCH' : 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date: date,
                    receiptNumber: receiptNumber,
                    supplierId: supplierId === '' ? undefined : Number(supplierId),
                    note: note,
                    isEquipment: isEquipment,
                    categoryId: isEquipment ? undefined : Number(categoryId),
                    equipmentAccountCode: isEquipment ? equipmentType : undefined,
                    usefulLifeYears: isEquipment && years > 0 ? years : 0,
                    depreciationRate: isEquipment && rate > 0 ? rate : 0,
                    amountHT: amount,
                    vatRate: Number(vatRate),
                    vatDeductible: vatDeductible === 'yes',
                    paymentStatus: paymentStatus,
                    paymentMethod: paymentMethod,
                    dueDate: paymentStatus === 'unpaid' ? dueDate : undefined,
                    costBehavior: costBehavior,
                    chargeType: chargeType,
                    allocations: buildAllocationInputs(chargeType, directCenterId, percentages, costCenters)
                })
            });
            const data = await response.json();
            if (!response.ok) {
                // NEW CONCEPT: Array.isArray   true when the value is a list; the backend sends one message or a list of messages.
                const message = Array.isArray(data.message) ? data.message[0] : data.message;
                showError(message || 'Could not save the expense.');
                return;
            }
            const saved = toExpense(data);
            onSave(saved);
            resetForm();
            toast(`${isEditing ? 'Updated' : 'Saved'}: ${saved.categoryName}   ${saved.amountTTC} MAD`, 'success');
        } catch {
            showError('The server is not reachable.');
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-[14px] border border-slate-200 bg-white p-5 shadow-card"
        >
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-slate-900">
                    {isEditing ? 'Edit expense' : 'Add an expense'}
                </h3>
                {isEditing && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        className="text-[13px] font-medium text-slate-500 hover:text-slate-900"
                    >
                        Cancel edit
                    </button>
                )}
            </div>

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
                        depreciationRate={depreciationRate}
                        onDepreciationRateChange={handleDepreciationRateChange}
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

            <FormSection title="How much?" hint="Amount without VAT (HT), then the VAT rate.">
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
                <ChoiceGroup options={vatRateOptions} selectedValue={vatRate} onSelect={handleVatRateSelect} />
                <p className="text-[13px] text-slate-600">
                    VAT: {previewVat} MAD · <span className="font-semibold">Total TTC: {previewTTC} MAD</span>
                </p>
                <p className="text-xs text-slate-500">Can you recover this VAT? (deductible)</p>
                <ChoiceGroup
                    options={yesNoOptions}
                    selectedValue={vatDeductible}
                    onSelect={handleVatDeductibleSelect}
                />
            </FormSection>

            <FormSection title="When?">
                <input type="date" value={date} onChange={handleDateChange} className={inputClass} />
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
                {paymentStatus === 'unpaid' && (
                    <div className="space-y-1 pt-1">
                        <p className="text-xs text-slate-500">Pay before:</p>
                        <input type="date" value={dueDate} onChange={handleDueDateChange} className={inputClass} />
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

            <FormSection title="Who is this cost for?" hint="Which activity of your shop uses it.">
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
                    {showDetails ? '▾ Hide details' : '▸ More details (optional)'}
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
                            <div className="space-y-2">
                                <select value={supplierId} onChange={handleSupplierChange} className={inputClass}>
                                    <option value="">No supplier</option>
                                    {suppliers.map((supplier) => (
                                        <option key={supplier.id} value={supplier.id}>
                                            {supplier.name}
                                        </option>
                                    ))}
                                </select>
                                <AddOptionInput
                                    buttonLabel="+ Add a supplier"
                                    placeholder="e.g. Lydec"
                                    onAdd={handleAddSupplier}
                                />
                            </div>
                            <input
                                type="text"
                                value={note}
                                onChange={handleNoteChange}
                                placeholder="Note (e.g. Rent November)"
                                className={inputClass}
                            />
                        </div>
                    </div>
                )}
            </div>

            {errorMessage && <p className="text-[13px] font-medium text-red-600">{errorMessage}</p>}
            <button
                type="submit"
                disabled={isSaving}
                className="h-10 w-full rounded-lg bg-indigo-600 text-[13.5px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
                {saveLabel}
            </button>
        </form>
    );
}
