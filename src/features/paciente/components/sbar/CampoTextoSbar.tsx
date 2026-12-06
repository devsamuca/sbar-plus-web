import ContadorCaracteres from "../../../../shared/components/ContadorCaracteres";

export type CampoTextoSbarProps = {
    id: string;
    rotulo: string;
    icone: string;
    valor: string | null | undefined;
    maximo: number;
    erro?: string;
    alturaMinima?: string;
    onChange: (valor: string) => void;
};

const CampoTextoSbar = (props: CampoTextoSbarProps) => {
    const valor = props.valor ?? "";
    const idContador = `${props.id}-contador`;
    const idErro = `${props.id}-erro`;

    return (
        <hgroup className="w-full bg-E5F3FD p-3 rounded-xl flex flex-col gap-2">
            <label htmlFor={props.id} className="flex flex-row gap-2 items-center color-4E4E4E text-sm font-bold color-309AC7">
                <img src={props.icone} alt="" className="h-4" loading="lazy" />
                {props.rotulo}
            </label>
            <textarea id={props.id}
                className={`w-full bg-white rounded-xl ${props.alturaMinima ?? "min-h-20"} text-sm p-2 outline-309AC7 color-4E4E4E border ${props.erro ? "border-red-500" : "border-transparent"}`}
                placeholder="Digite aqui..."
                value={valor}
                maxLength={props.maximo}
                aria-invalid={props.erro ? true : undefined}
                aria-describedby={props.erro ? `${idContador} ${idErro}` : idContador}
                onChange={(e) => props.onChange(e.target.value)}
            ></textarea>
            <div className="flex justify-between gap-2">
                {props.erro ? <span id={idErro} role="alert" className="text-xs text-red-600">{props.erro}</span> : <span />}
                <ContadorCaracteres id={idContador} atual={valor.length} maximo={props.maximo} />
            </div>
        </hgroup>
    );
};

export default CampoTextoSbar;
