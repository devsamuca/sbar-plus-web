import type { SbarProps } from "./SbarProps"
const MaisIcon = "/icons/mais-blue.png";
const AntibioticoIcon = "/icons/antibiotico.png";
const MedicacaoIcon = "/icons/medicacao.png";
const CamaMedicaIcon = "/icons/cama-medica.png";
import CampoTextoSbar from "./CampoTextoSbar"
import { LIMITES_SBAR } from "../../utils/sbar"
import type { CampoOutros } from "../../types/camposSbar"

const AdicionaisPaciente = (props: SbarProps) => {
    const alterar = (campo: CampoOutros, valor: string) =>
        props.setSbar({ ...props.sbar, outros: { ...props.sbar.outros, [campo]: valor } });

    return (
        <>
            <div className="px-5 py-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg w-full">
                <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-lg font-bold">
                    <img src={MaisIcon} alt="Estetoscópio"
                        className="h-6" loading="lazy" />
                    Informações Adicionais
                </h1>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="antibioticos" rotulo="Antibióticos" icone={AntibioticoIcon}
                        valor={props.sbar?.outros?.antibioticos} maximo={LIMITES_SBAR.antibioticos} erro={props.errors?.antibioticos}
                        onChange={(valor) => alterar("antibioticos", valor)} />
                    <CampoTextoSbar id="medicacoesEspeciais" rotulo="Medicações Especiais" icone={MedicacaoIcon}
                        valor={props.sbar?.outros?.medicacoesEspeciais} maximo={LIMITES_SBAR.medicacoesEspeciais} erro={props.errors?.medicacoesEspeciais}
                        onChange={(valor) => alterar("medicacoesEspeciais", valor)} />
                </section>
                <section className="flex flex-row gap-5">
                    <CampoTextoSbar id="drogas" rotulo="Drogas" icone={AntibioticoIcon}
                        valor={props.sbar?.outros?.drogas} maximo={LIMITES_SBAR.drogas} erro={props.errors?.drogas}
                        onChange={(valor) => alterar("drogas", valor)} />
                    <CampoTextoSbar id="sedoanalgesia" rotulo="Sedoanalgesia" icone={MedicacaoIcon}
                        valor={props.sbar?.outros?.sedoanalgesia} maximo={LIMITES_SBAR.sedoanalgesia} erro={props.errors?.sedoanalgesia}
                        onChange={(valor) => alterar("sedoanalgesia", valor)} />
                </section>
                <CampoTextoSbar id="outras" rotulo="Outras Informações" icone={CamaMedicaIcon} alturaMinima="min-h-15"
                    valor={props.sbar?.outros?.outras} maximo={LIMITES_SBAR.outras} erro={props.errors?.outras}
                    onChange={(valor) => alterar("outras", valor)} />
            </div>
        </>
    )
}

export default AdicionaisPaciente
