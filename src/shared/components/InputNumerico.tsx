
export type InputNumericoProps = {
    id: string
    label: string
    value: number | null | undefined
    onChange: (value: number | undefined) => void
    onBlur?: () => void
    error?: string
    inteiro?: boolean
}

const InputNumerico = (props: InputNumericoProps) => {
    const errorId = `${props.id}-error`;

    return (
        <div className="flex flex-col gap-1 items-end color-4E4E4E text-sm">
            <p className="flex flex-row gap-2 items-center justify-between w-full">
                <label htmlFor={props.id} className="font-bold">{props.label}: </label>
                <input type="number" name={props.id} id={props.id}
                    value={props.value ?? ""}
                    step={props.inteiro ? 1 : "any"}
                    inputMode={props.inteiro ? "numeric" : "decimal"}
                    aria-invalid={props.error ? true : undefined}
                    aria-describedby={props.error ? errorId : undefined}
                    onChange={(e) => props.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                    onBlur={props.onBlur}
                    className={`border px-2 py-1 w-45 text-sm color-4E4E4E disabled:cursor-not-allowed max-md:w-45 ${props.error ? "border-red-500" : "border-BBBEC0"}`} />
            </p>
            {props.error && (
                <span id={errorId} role="alert" className="text-xs text-red-600">{props.error}</span>
            )}
        </div>
    )
}

export default InputNumerico
