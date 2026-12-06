const adicionarUsuario = "/icons/adicionar-usuario.png";
import { useState } from "react";
import useToastfy from "../../../shared/hooks/useToastfy";
import { API_URL, abrirPdf, notificarErro } from "../../../api/client";
const impressoraComPapel = "/icons/impressora-com-papel.png";
const marcapagina = "/icons/marca-paginas.png";
const analiseDeDados = "/icons/analise-de-dados-blue.webp";
import InputNumerico from "../../../shared/components/InputNumerico";
import { validarCampoSinalVital } from "../utils/sinaisVitais";
import { faixaEscoreNews2 } from "../../../shared/utils/escoreNews2";
import type { CampoNumericoSinaisVitais, ErrosSinaisVitais } from "../types/sinaisVitais";
import type { SinaisVitais } from "../../../api/types/sinaisVitais"

export type SinaisVitaisProps = {
    sinaisVitais: SinaisVitais
    atendimento: number | undefined
    setSinaisVitais: (sv: SinaisVitais) => void
    erros: ErrosSinaisVitais
    setErros: (erros: ErrosSinaisVitais) => void
    onSalvar: () => void
    isSaving: boolean
    alterado: boolean
    aoAbrirEvolucao: () => void
}

const AvaliacaoClinica = (props: SinaisVitaisProps) => {

    const { toAstError } = useToastfy();
    const [isLoadingImprimir, setIsLoadingImprimir] = useState(false);

    const handleImprimirSinaisVitais = async () => {
        setIsLoadingImprimir(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/sinais-vitais/paciente/${props.atendimento}`,
            'Erro ao gerar relatório de sinais vitais. Tente novamente.', `sinais-vitais-${props.atendimento}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsLoadingImprimir(false);
    }

    const sv = props.sinaisVitais;
    const set = props.setSinaisVitais;

    const alterarNumero = (campo: CampoNumericoSinaisVitais, valor: number | undefined) => {
        props.setErros({ ...props.erros, [campo]: valor === undefined ? undefined : validarCampoSinalVital(campo, valor) });
        set({ ...sv, [campo]: valor ?? null });
    };

    const faixaEscore = sv?.escore == null ? null : faixaEscoreNews2(sv.escore);

    const validarAoSair = (campo: CampoNumericoSinaisVitais) => {
        props.setErros({ ...props.erros, [campo]: validarCampoSinalVital(campo, sv?.[campo]) });
    };

    return (
        <>
            <div className="p-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg">
                <div className="flex flex-row gap-2 items-center justify-between">
                    <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm font-bold">
                        <img src={adicionarUsuario} alt="" className="h-4" loading="lazy" />
                        <span>Avaliação Clínica</span>
                    </p>
                    <button type="button" id="btn-evolucao-sinais-vitais"
                        onClick={props.aoAbrirEvolucao}
                        disabled={!props.atendimento}
                        className="bg-white border border-138CBD color-138CBD py-1 px-3 text-sm cursor-pointer flex gap-1.5 items-center
                                transition duration-100 ease-in-out hover:scale-102 hover:bg-E5F3FD disabled:opacity-50 rounded-md disabled:cursor-not-allowed">
                        Evolução
                        <img src={analiseDeDados} alt="" className="h-3.5" loading="lazy" />
                    </button>
                </div>
                <p className="text-xs text-gray-500">Salvos separadamente do SBAR pelo botão Salvar deste bloco.</p>
                {sv?.escore != null && faixaEscore && (
                    <section className="flex flex-col gap-1" aria-live="polite">
                        <p className="flex flex-row gap-2 items-center justify-between text-ink text-sm">
                            <span className="font-bold">Escore NEWS2:</span>
                            <span className={`px-2 py-0.5 rounded-full text-white text-sm ${faixaEscore.classe}`}>
                                {sv.escore} · {faixaEscore.rotulo}
                            </span>
                        </p>
                        {props.alterado && (
                            <p className="text-xs text-warning font-semibold">Referente ao último registro salvo. Salve para recalcular.</p>
                        )}
                    </section>
                )}
                <p className="linha"></p>
                <InputNumerico id="peso" label="Peso (kg)" value={sv?.vlPeso}
                    error={props.erros.vlPeso}
                    onBlur={() => validarAoSair("vlPeso")}
                    onChange={(valor) => alterarNumero("vlPeso", valor)} />
                <InputNumerico id="altura" label="Altura (cm)" value={sv?.vlAltura}
                    error={props.erros.vlAltura} inteiro
                    onBlur={() => validarAoSair("vlAltura")}
                    onChange={(valor) => alterarNumero("vlAltura", valor)} />
                <InputNumerico id="temperatura" label="Temperatura (°C)" value={sv?.vlTemperatura}
                    error={props.erros.vlTemperatura}
                    onBlur={() => validarAoSair("vlTemperatura")}
                    onChange={(valor) => alterarNumero("vlTemperatura", valor)} />
                <InputNumerico id="freqCard" label="Freq. Cardíaca(bpm)" value={sv?.vlFreqCard}
                    error={props.erros.vlFreqCard} inteiro
                    onBlur={() => validarAoSair("vlFreqCard")}
                    onChange={(valor) => alterarNumero("vlFreqCard", valor)} />
                <InputNumerico id="freqRes" label="Freq. Respiratória(rpm)" value={sv?.vlFreqRes}
                    error={props.erros.vlFreqRes} inteiro
                    onBlur={() => validarAoSair("vlFreqRes")}
                    onChange={(valor) => alterarNumero("vlFreqRes", valor)} />
                <InputNumerico id="satO2" label="Sat. O2 (%)" value={sv?.vlSatO2}
                    error={props.erros.vlSatO2}
                    onBlur={() => validarAoSair("vlSatO2")}
                    onChange={(valor) => alterarNumero("vlSatO2", valor)} />
                <InputNumerico id="paSistolica" label="PA Sistólica" value={sv?.vlPaSistolica}
                    error={props.erros.vlPaSistolica} inteiro
                    onBlur={() => validarAoSair("vlPaSistolica")}
                    onChange={(valor) => alterarNumero("vlPaSistolica", valor)} />
                <InputNumerico id="paDiastolica" label="PA Diastólica" value={sv?.vlPaDiastolica}
                    error={props.erros.vlPaDiastolica} inteiro
                    onBlur={() => validarAoSair("vlPaDiastolica")}
                    onChange={(valor) => alterarNumero("vlPaDiastolica", valor)} />
                <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm justify-between">
                    <label htmlFor="suporteVent" className="font-bold">Suporte Vent: </label>
                    <select name="suporteVent" id="suporteVent"
                        value={sv?.vlSuporteVent || ""}
                        onChange={(e) => set({ ...sv, vlSuporteVent: e.target.value })}
                        className="color-BBBEC0 border-BBBEC0 p-1 px-2 w-45 text-sm max-md:w-45">
                        <option value="" disabled>Selecione</option>
                        <option value="AR AMBIENTE">AR AMBIENTE</option>
                        <option value="CATETER">CATETER O2</option>
                        <option value="VENTURI">VENTURI</option>
                        <option value="ALTO FLUXO">ALTO FLUXO</option>
                        <option value="NEBULIZACAO">NEBULIZACAO</option>
                    </select>
                </p>
                <p className="flex flex-row gap-2 items-center color-4E4E4E text-sm justify-between">
                    <label htmlFor="consciencia" className="font-bold">Consciência: </label>
                    <select name="consciencia" id="consciencia"
                        value={sv?.vlConsciencia || ""}
                        onChange={(e) => set({ ...sv, vlConsciencia: e.target.value })}
                        className="color-BBBEC0 border-BBBEC0 p-1 px-2 w-45 text-sm max-md:w-45">
                        <option value="" disabled>Selecione</option>
                        <option value="ALERTA">ALERTA</option>
                        <option value="CONFUSAO">CONFUSO</option>
                        <option value="SONOLENTO">SONOLENTO</option>
                        <option value="RESPONDE A DOR">RESPONDE A DOR</option>
                        <option value="IRRESPONSIVO">IRRESPONSIVO</option>
                    </select>
                </p>
                <p className="linha"></p>
                <section className="flex flex-row justify-between">
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <input type="checkbox" id="nefrostomia"
                            checked={sv?.snNefrostomia == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snNefrostomia: e.target.checked ? 'S' : 'N' })}
                        />
                        <label htmlFor="nefrostomia" className="font-bold">Nefrostomia</label>
                    </hgroup>
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <label htmlFor="drenos" className="font-bold">Drenos</label>
                        <input type="checkbox" id="drenos"
                            checked={sv?.snDrenos == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snDrenos: e.target.checked ? 'S' : 'N' })}
                        />
                    </hgroup>
                </section>
                <section className="flex flex-row justify-between">
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <input type="checkbox" id="avp"
                            checked={sv?.snAvp == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snAvp: e.target.checked ? 'S' : 'N' })}
                        />
                        <label htmlFor="avp" className="font-bold">A.V.P</label>
                    </hgroup>
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <label htmlFor="cvc" className="font-bold">C.V.C</label>
                        <input type="checkbox" id="cvc"
                            checked={sv?.snCvc == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snCvc: e.target.checked ? 'S' : 'N' })}
                        />
                    </hgroup>
                </section>
                <section className="flex flex-row justify-between">
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <input type="checkbox" id="picc"
                            checked={sv?.snPicc == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snPicc: e.target.checked ? 'S' : 'N' })}
                        />
                        <label htmlFor="picc" className="font-bold">P.I.C.C</label>
                    </hgroup>
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <label htmlFor="svd" className="font-bold">S.V.D</label>
                        <input type="checkbox" id="svd"
                            checked={sv?.snSvd == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snSvd: e.target.checked ? 'S' : 'N' })}
                        />
                    </hgroup>
                </section>
                <section className="flex flex-row justify-between">
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <input type="checkbox" id="tqtneb"
                            checked={sv?.snTqtNeb == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snTqtNeb: e.target.checked ? 'S' : 'N' })}
                        />
                        <label htmlFor="tqtneb" className="font-bold">T.Q.T./N.E.B</label>
                    </hgroup>
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <label htmlFor="sng" className="font-bold">S.N.G</label>
                        <input type="checkbox" id="sng"
                            checked={sv?.snSng == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snSng: e.target.checked ? 'S' : 'N' })}
                        />
                    </hgroup>
                </section>
                <section className="flex flex-row justify-between">
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <input type="checkbox" id="sne"
                            checked={sv?.snSne == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snSne: e.target.checked ? 'S' : 'N' })}
                        />
                        <label htmlFor="sne" className="font-bold">S.N.E</label>
                    </hgroup>
                    <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm justify-between">
                        <label htmlFor="tqtvm" className="font-bold">T.Q.T./V.M</label>
                        <input type="checkbox" id="tqtvm"
                            checked={sv?.snTqtVm == 'S'}
                            onChange={(e) =>
                                set({ ...sv, snTqtVm: e.target.checked ? 'S' : 'N' })}
                        />
                    </hgroup>
                </section>
                <p className="linha"></p>
                <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm">
                    <input type="checkbox" id="arcomprimido"
                        checked={sv?.snArComprimido == 'S'}
                        onChange={(e) =>
                            set({ ...sv, snArComprimido: e.target.checked ? 'S' : 'N' })}
                    />
                    <label htmlFor="arcomprimido" className="font-bold">Ar Comprimido</label>
                </hgroup>
                <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm">
                    <input type="checkbox" id="dpoc"
                        checked={sv?.snDpoc == 'S'}
                        onChange={(e) =>
                            set({ ...sv, snDpoc: e.target.checked ? 'S' : 'N' })}
                    />
                    <label htmlFor="dpoc" className="font-bold">DPOC</label>
                </hgroup>
                <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm">
                    <input type="checkbox" id="decubito"
                        checked={sv?.snMudancaDecubito == 'S'}
                        onChange={(e) =>
                            set({ ...sv, snMudancaDecubito: e.target.checked ? 'S' : 'N' })}
                    />
                    <label htmlFor="decubito" className="font-bold">Mudança Decúbito</label>
                </hgroup>
                <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm">
                    <input type="checkbox" id="grades"
                        checked={sv?.snGradesElevadas == 'S'}
                        onChange={(e) =>
                            set({ ...sv, snGradesElevadas: e.target.checked ? 'S' : 'N' })}
                    />
                    <label htmlFor="grades" className="font-bold">Grades Elevadas (30º à 45º)</label>
                </hgroup>
                <hgroup className="flex flex-row gap-1 items-center color-4E4E4E text-sm">
                    <input type="checkbox" id="vias"
                        checked={sv?.snAspiracao == 'S'}
                        onChange={(e) =>
                            set({ ...sv, snAspiracao: e.target.checked ? 'S' : 'N' })}
                    />
                    <label htmlFor="vias" className="font-bold">Aspiração de vias Aéreas</label>
                </hgroup>
                <p className="linha"></p>
                <section className="flex flex-row gap-2">
                    <button
                        onClick={handleImprimirSinaisVitais}
                        type="button"
                        id="btn-imprimir-sinais-vitais"
                        disabled={isLoadingImprimir}
                        className="bg-138CBD text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                                transition duration-100 ease-in-out hover:scale-102 disabled:opacity-50 rounded-md disabled:cursor-not-allowed w-full justify-center mt-1">
                        {isLoadingImprimir ? 'Imprimindo...' : `Imprimir `}
                        <img src={impressoraComPapel} alt="Imprimir" className="h-3" loading="lazy" />
                    </button>
                    <button
                        onClick={props.onSalvar}
                        type="button"
                        id="btn-salvar-sinais-vitais"
                        disabled={props.isSaving || !props.atendimento}
                        className="bg-15B46F text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                                transition duration-100 ease-in-out hover:scale-102 disabled:opacity-50 rounded-md disabled:cursor-not-allowed w-full justify-center mt-1">
                        {props.isSaving ? 'Salvando...' : props.alterado ? 'Salvar *' : 'Salvar'}
                        <img src={marcapagina} alt="" className="h-3" loading="lazy" />
                    </button>
                </section>
            </div>

        </>
    )
}

export default AvaliacaoClinica