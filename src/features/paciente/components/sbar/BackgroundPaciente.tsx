import type { SbarProps } from "./SbarProps"
const pergaminhoAntigo = "/icons/pergaminho-antigo.png";
const alerta = "/icons/alerta.png";
const simboloMedico = "/icons/simbolo-medico.png";
import CampoTextoSbar from "./CampoTextoSbar";
import { LIMITES_SBAR } from "../../utils/sbar";

const BackgroundPaciente = (props: SbarProps) => {
    const alterar = (campo: "alergias" | "comorbidades", valor: string) =>
        props.setSbar({ ...props.sbar, background: { ...props.sbar.background, [campo]: valor } });

    return (
        <>
            <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
                <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                    <img src={pergaminhoAntigo} alt="Estetoscópio"
                        className="h-6" loading="lazy" />
                    Breve Histórico
                </h1>
                <p className="linha"></p>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="alergias" rotulo="Alergias" icone={alerta}
                        valor={props.sbar?.background?.alergias} maximo={LIMITES_SBAR.alergias} erro={props.errors?.alergias}
                        onChange={(valor) => alterar("alergias", valor)} />
                    <CampoTextoSbar id="comorbidades" rotulo="Comorbidades" icone={simboloMedico}
                        valor={props.sbar?.background?.comorbidades} maximo={LIMITES_SBAR.comorbidades} erro={props.errors?.comorbidades}
                        onChange={(valor) => alterar("comorbidades", valor)} />
                </section>
            </div>
        </>
    )
}

export default BackgroundPaciente
