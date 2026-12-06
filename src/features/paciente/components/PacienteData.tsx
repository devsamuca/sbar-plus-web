import { formatarData } from "../../../shared/utils/datas";
import type { Atendimento } from "../../../api/types/atendimento"

export type PacienteDataProps = {
    atendimento: Atendimento | null
}
const pacienteIcon = "/icons/paciente-icon.png";
const PacienteData = (props: PacienteDataProps) => {
    return (
        <div className="p-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg">
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm font-bold">
                <img src={pacienteIcon} alt="Limpar" className="h-4" loading="lazy" />
                <span>Dados do Paciente</span>
            </p>
            <p className="linha"></p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Atendimento: </span>
                <span className="color-4E4E4E">{props.atendimento?.id}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Data: </span>
                <span className="color-4E4E4E">{formatarData(props.atendimento?.dataAtendimento)}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Nome: </span>
                <span className="color-4E4E4E">{props.atendimento?.paciente?.nome}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Sexo: </span>
                <span className="color-4E4E4E">{props.atendimento?.paciente?.sexo ?? "Não informado"}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Idade: </span>
                <span className="color-4E4E4E">{props.atendimento?.paciente?.idade} ano(s)</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Data de Nascimento: </span>
                <span className="color-4E4E4E">
                    {formatarData(props.atendimento?.paciente?.dataNascimento)}
                </span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Leito: </span>
                <span className="color-4E4E4E">{props.atendimento?.leito?.descricao || "N/A"}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Titular: </span>
                <span className="color-4E4E4E">{props.atendimento?.prestador?.nome}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Convênio: </span>
                <span className="color-4E4E4E">{props.atendimento?.convenio?.nome}</span>
            </p>
            <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm">
                <span className="font-bold">Permanência: </span>
                <span className="color-4E4E4E">{Number(props.atendimento?.permanencia).toFixed(0)} dia(s)</span>
            </p>
        </div>
    )
}

export default PacienteData