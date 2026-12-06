import type { SbarProps } from "./SbarProps"
const estetoscopio = "/icons/estetoscopio.png";
const checkUpMedico = "/icons/check-up-medico.png";
const escudo = "/icons/escudo.png";
const camaMedica = "/icons/cama-medica.png";
const virus = "/icons/virus.png";
const diminuir = "/icons/diminuir.png";
import CampoTextoSbar from "./CampoTextoSbar"
import { LIMITES_SBAR } from "../../utils/sbar"
import SelectOpcoes from "../../../../shared/components/SelectOpcoes"
import type { OpcaoSelect } from "../../../../shared/types/opcaoSelect"

const paraOpcoes = (valores: string[]): OpcaoSelect[] =>
    valores.map(v => ({ value: v, label: v }));

const OPCOES_PERFIL_CCIH: OpcaoSelect[] = paraOpcoes([
    "LIMPO",
    "PC",
    "CR",
    "MR",
    "NDM",
    "ISOLAMENTO",
    "DOENÇA INFECTO CONTAGIOSA",
    "CLOSTRIDIUM",
    "PR",
]);

const OPCOES_EVENTOS_ADVERSOS: OpcaoSelect[] = paraOpcoes([
    "QUEDA DO PACIENTE",
    "EXTUBAÇÃO ACIDENTAL",
    "PERDA DE SNG/SNE",
    "LESÃO POR PRESSÃO ESTAGIO 1",
    "LESÃO POR PRESSÃO ESTAGIO 2",
    "LESÃO POR PRESSÃO ESTAGIO 3",
    "LESÃO POR PRESSÃO ESTAGIO 4",
    "LESÃO POR PRESSÃO ESTAGIO NÃO ESTADIAVEL",
    "LESÃO POR PRESSÃO DE OUTRA INSTITUIÇÃO",
    "LESÃO POR PRESSÃO TISSULAR PROFUNDA",
    "LESÃO POR PRESSÃO EM MEMBRANA MUCOSA",
    "LESÃO POR PRESSÃO RELACIONADA A DISPOSITIVO MÉDICO",
    "FLEBITE",
    "PERDA DE DRENO",
    "PCR - ÓBITO",
    "PCR - REVERSÃO",
    "EVASÃO DE PACIENTE",
    "QUEIMADURA ACIDENTAL",
    "EVENTO ADVERSO NO CC",
    "BRONCOASPIRAÇÃO",
    "TERAPIA NUTRICIONAL",
    "LOCAÇÃO DE PACIENTE EM LEITO INADEQUADO",
    "SEM EVENTO",
    "OUTROS",
]);

const SituacaoPaciente = (props: SbarProps) => {
    const alterar = (campo: "diagnostico" | "metasSeguranca" | "procedimentos", valor: string) =>
        props.setSbar({ ...props.sbar, situacao: { ...props.sbar.situacao, [campo]: valor } });

    const alterarOutros = (campo: "perfilCCIH" | "eventosAdversos", valor: string) =>
        props.setSbar({ ...props.sbar, outros: { ...props.sbar.outros, [campo]: valor } });

    return (
        <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
            <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                <img src={estetoscopio} alt="Estetoscópio"
                    className="h-6" loading="lazy" />
                Situação
            </h1>
            <p className="linha"></p>
            <section className="flex flex-row flex-wrap gap-5">
                <hgroup className="w-fit bg-E5F3FD p-3 rounded-xl">
                    <SelectOpcoes id="perfilCcih" label="Perfil CCIH" icone={virus}
                        value={props.sbar?.outros?.perfilCCIH}
                        options={OPCOES_PERFIL_CCIH}
                        error={props.errors?.perfilCcih}
                        onChange={(value) => alterarOutros("perfilCCIH", value)} />
                </hgroup>
                <hgroup className="w-fit bg-E5F3FD p-3 rounded-xl">
                    <SelectOpcoes id="eventosAdversos" label="Eventos Adversos" icone={diminuir}
                        value={props.sbar?.outros?.eventosAdversos}
                        options={OPCOES_EVENTOS_ADVERSOS}
                        error={props.errors?.eventosAdversos}
                        onChange={(value) => alterarOutros("eventosAdversos", value)} />
                </hgroup>
            </section>
            <CampoTextoSbar id="diagnosticoAtual" rotulo="Diagnostico Médico Atual" icone={checkUpMedico} alturaMinima="min-h-26"
                valor={props.sbar?.situacao?.diagnostico} maximo={LIMITES_SBAR.diagnosticoAtual} erro={props.errors?.diagnosticoAtual}
                onChange={(valor) => alterar("diagnostico", valor)} />
            <CampoTextoSbar id="metasSeguranca" rotulo="Metas de Segurança" icone={escudo} alturaMinima="min-h-26"
                valor={props.sbar?.situacao?.metasSeguranca} maximo={LIMITES_SBAR.metasSeguranca} erro={props.errors?.metasSeguranca}
                onChange={(valor) => alterar("metasSeguranca", valor)} />
            <CampoTextoSbar id="procedimentos" rotulo="Procedimentos" icone={camaMedica} alturaMinima="min-h-26"
                valor={props.sbar?.situacao?.procedimentos} maximo={LIMITES_SBAR.procedimentos} erro={props.errors?.procedimentos}
                onChange={(valor) => alterar("procedimentos", valor)} />
        </div>
    )
}

export default SituacaoPaciente
