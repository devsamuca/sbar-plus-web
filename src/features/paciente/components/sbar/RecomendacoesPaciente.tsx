import type { SbarProps } from "./SbarProps"
const mensagensDeTexto = "/icons/mensagens-de-texto.png";
const coracao = "/icons/coracao.png";
const lupaPlus = "/icons/lupa-plus.png";
import CampoTextoSbar from "./CampoTextoSbar"
import { LIMITES_SBAR } from "../../utils/sbar"

const RecomendacoesPaciente = (props: SbarProps) => {
    const alterar = (campo: "cuidadosEspecificos" | "outros", valor: string) =>
        props.setSbar({ ...props.sbar, recomendacao: { ...props.sbar.recomendacao, [campo]: valor } });

    return (
        <>
            <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
                <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                    <img src={mensagensDeTexto} alt="Estetoscópio"
                        className="h-6" loading="lazy" />
                    Recomendações
                </h1>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="cuidadosEspecificos" rotulo="Cuidados Específicos" icone={coracao}
                        valor={props.sbar?.recomendacao?.cuidadosEspecificos} maximo={LIMITES_SBAR.cuidadosEspecificos} erro={props.errors?.cuidadosEspecificos}
                        onChange={(valor) => alterar("cuidadosEspecificos", valor)} />
                    <CampoTextoSbar id="outros" rotulo="Outros" icone={lupaPlus}
                        valor={props.sbar?.recomendacao?.outros} maximo={LIMITES_SBAR.outros} erro={props.errors?.outros}
                        onChange={(valor) => alterar("outros", valor)} />
                </section>
            </div>
        </>
    )
}

export default RecomendacoesPaciente
