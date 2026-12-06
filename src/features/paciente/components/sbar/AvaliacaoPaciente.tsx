import type { SbarProps } from "./SbarProps"
const planoDeSaude = "/icons/plano-de-saude.png";
const enigma = "/icons/enigma.png";
const pulmoes = "/icons/pulmoes.png";
const restaurante = "/icons/restaurante.png";
const homemAndando = "/icons/homem-andando.png";
const medicacao = "/icons/medicacao.png";
const curativo = "/icons/curativo.png";
const dispositivosVasculares = "/icons/dispositivos-vasculares.png";
const drenos = "/icons/encanamento-encanamento-dreno-encanamento.png";
import CampoTextoSbar from "./CampoTextoSbar"
import { LIMITES_SBAR } from "../../utils/sbar"
import type { CampoAvaliacao } from "../../types/camposSbar"

const AvaliacaoPaciente = (props: SbarProps) => {
    const alterar = (campo: CampoAvaliacao, valor: string) =>
        props.setSbar({ ...props.sbar, avaliacao: { ...props.sbar.avaliacao, [campo]: valor } });

    return (
        <>
            <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
                <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                    <img src={planoDeSaude} alt="Estetoscópio"
                        className="h-6" loading="lazy" />
                    Avaliação
                </h1>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="avConsciencia" rotulo="Consciência" icone={enigma}
                        valor={props.sbar?.avaliacao?.consciencia} maximo={LIMITES_SBAR.avConsciencia} erro={props.errors?.avConsciencia}
                        onChange={(valor) => alterar("consciencia", valor)} />
                    <CampoTextoSbar id="avRespiratorio" rotulo="Padrão Respiratório" icone={pulmoes}
                        valor={props.sbar?.avaliacao?.respiratorio} maximo={LIMITES_SBAR.avRespiratorio} erro={props.errors?.avRespiratorio}
                        onChange={(valor) => alterar("respiratorio", valor)} />
                </section>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="avAlimentacao" rotulo="Alimentação" icone={restaurante}
                        valor={props.sbar?.avaliacao?.alimentacao} maximo={LIMITES_SBAR.avAlimentacao} erro={props.errors?.avAlimentacao}
                        onChange={(valor) => alterar("alimentacao", valor)} />
                    <CampoTextoSbar id="locomocao" rotulo="Locomoção" icone={homemAndando}
                        valor={props.sbar?.avaliacao?.locomocao} maximo={LIMITES_SBAR.locomocao} erro={props.errors?.locomocao}
                        onChange={(valor) => alterar("locomocao", valor)} />
                </section>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="medicacoes" rotulo="Medicações" icone={medicacao}
                        valor={props.sbar?.avaliacao?.medicacoes} maximo={LIMITES_SBAR.medicacoes} erro={props.errors?.medicacoes}
                        onChange={(valor) => alterar("medicacoes", valor)} />
                    <CampoTextoSbar id="curativos" rotulo="Curativos" icone={curativo}
                        valor={props.sbar?.avaliacao?.curativos} maximo={LIMITES_SBAR.curativos} erro={props.errors?.curativos}
                        onChange={(valor) => alterar("curativos", valor)} />
                </section>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="dispositivosVasculares" rotulo="Dispositivos Vasculares" icone={dispositivosVasculares}
                        valor={props.sbar?.avaliacao?.dispositivosVasculares} maximo={LIMITES_SBAR.dispositivosVasculares} erro={props.errors?.dispositivosVasculares}
                        onChange={(valor) => alterar("dispositivosVasculares", valor)} />
                    <CampoTextoSbar id="drenagem" rotulo="Drenagem" icone={drenos}
                        valor={props.sbar?.avaliacao?.drenagem} maximo={LIMITES_SBAR.drenagem} erro={props.errors?.drenagem}
                        onChange={(valor) => alterar("drenagem", valor)} />
                </section>
            </div>
        </>
    )
}

export default AvaliacaoPaciente
