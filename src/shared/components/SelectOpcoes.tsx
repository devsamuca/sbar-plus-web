import type { OpcaoSelect } from "../types/opcaoSelect"

export type SelectOpcoesProps = {
    id: string
    label: string
    icone?: string
    value: string | null | undefined
    options: OpcaoSelect[]
    onChange: (value: string) => void
    error?: string
}

const SelectOpcoes = (props: SelectOpcoesProps) => {
    const value = props.value ?? "";
    const isLegado = value !== "" && !props.options.some(o => o.value === value);
    const errorId = `${props.id}-error`;

    return (
        <div className="flex flex-col gap-1 items-start color-4E4E4E text-sm">
            <p className="flex flex-row gap-2 items-center">
                <label htmlFor={props.id} className="flex flex-row gap-2 items-center font-bold color-309AC7">
                    {props.icone && <img src={props.icone} alt="" className="h-4" loading="lazy" />}
                    {props.label}:
                </label>
                <select name={props.id} id={props.id}
                    value={value}
                    aria-invalid={props.error ? true : undefined}
                    aria-describedby={props.error ? errorId : undefined}
                    onChange={(e) => props.onChange(e.target.value)}
                    className={`bg-white color-BBBEC0 p-1 px-2 w-45 text-sm max-md:w-45 rounded-md border ${props.error ? "border-red-500" : "border-BBBEC0"}`}>
                    <option value="" disabled>Selecione</option>
                    {isLegado && <option value={value}>{value}</option>}
                    {props.options.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
            </p>
            {props.error && (
                <span id={errorId} role="alert" className="text-xs text-red-600">{props.error}</span>
            )}
        </div>
    )
}

export default SelectOpcoes
