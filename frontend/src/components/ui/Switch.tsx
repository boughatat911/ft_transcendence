type SwitchProps = {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
};

export default function Switch({ checked, onChange, label }: SwitchProps) {
    return (
        <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-[19px] w-[34px] shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
            checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
        >
        <span
            className={`absolute left-0.5 top-0.5 h-[15px] w-[15px] rounded-full bg-white shadow-card transition-transform ${
            checked ? "translate-x-[15px]" : ""
            }`}
        />
        </button>
    );
}