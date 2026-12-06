import type { SbarProps } from "./SbarProps"
const gotaDeSangueAzul = "/icons/gota-de-sangue-azul.png";
const vasoSanitario = "/icons/vaso-sanitario.png";
import CampoTextoSbar from "./CampoTextoSbar"
import { LIMITES_SBAR } from "../../utils/sbar"

const EliminacoesPaciente = (props: SbarProps) => {
    const alterar = (campo: "diurno" | "noturno", valor: string) =>
        props.setSbar({ ...props.sbar, eliminacoes: { ...props.sbar.eliminacoes, [campo]: valor } });

    return (
        <>
            <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
                <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                    <img src={vasoSanitario} alt="Estetoscópio"
                        className="h-6" loading="lazy" />
                    Eliminações
                </h1>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="eliminacoesDiurno" rotulo="Diurno" icone={gotaDeSangueAzul}
                        valor={props.sbar?.eliminacoes?.diurno} maximo={LIMITES_SBAR.eliminacoesDiurno} erro={props.errors?.eliminacoesDiurno}
                        onChange={(valor) => alterar("diurno", valor)} />
                    <CampoTextoSbar id="eliminacoesNoturno" rotulo="Noturno" icone={gotaDeSangueAzul}
                        valor={props.sbar?.eliminacoes?.noturno} maximo={LIMITES_SBAR.eliminacoesNoturno} erro={props.errors?.eliminacoesNoturno}
                        onChange={(valor) => alterar("noturno", valor)} />
                </section>
            </div>
        </>
    )
}

export default EliminacoesPaciente
