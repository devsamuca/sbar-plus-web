import { Activity, useMemo, useState } from "react";
import { useAuthStore } from "../../../app/store/useAuthStore";
import EmptyTable from "../../../shared/components/EmptyTable";
import GraficoLinha from "../../../shared/components/GraficoLinha";
import type { SerieGrafico } from "../../../shared/components/GraficoLinha";
import ModalConfirmacao from "../../../shared/components/ModalConfirmacao";
import useEscape from "../../../shared/hooks/useEscape";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import { formatarDataHora, formatarHora } from "../../../shared/utils/datas";
import type { ColetaHgt } from "../../../api/types/coletaHgt";
import type { SinaisVitais } from "../../../api/types/sinaisVitais";

export type IndicadorEvolucao = "escore" | "vlTemperatura" | "vlFreqCard" | "vlFreqRes" | "vlSatO2" | "pa" | "hgt";

export type PopUpEvolucaoProps = {
    aberto: boolean;
    aoFechar: () => void;
    indicadorInicial: IndicadorEvolucao;
    registros: SinaisVitais[];
    coletasHgt: ColetaHgt[];
    carregando: boolean;
    excluindo: boolean;
    aoExcluir: (id: number) => void;
};

const fechar = "/icons/fechar.png";
const grafico = "/icons/analise-de-dados-blue.webp";
const lixeira = "/icons/lixeira.png";
const LoadingGifBlue = "/gif/loading-blue.gif";

const COR_PRIMARIA = "#138CBD";
const COR_SECUNDARIA = "#F47230";

const INDICADORES: { id: IndicadorEvolucao; rotulo: string; titulo: string; unidade: string }[] = [
    { id: "escore", rotulo: "NEWS2", titulo: "Escore NEWS2", unidade: "pontos" },
    { id: "vlTemperatura", rotulo: "Temperatura", titulo: "Temperatura", unidade: "°C" },
    { id: "vlFreqCard", rotulo: "FC", titulo: "Frequência cardíaca", unidade: "bpm" },
    { id: "vlFreqRes", rotulo: "FR", titulo: "Frequência respiratória", unidade: "irpm" },
    { id: "vlSatO2", rotulo: "SatO₂", titulo: "Saturação de O₂", unidade: "%" },
    { id: "pa", rotulo: "PA", titulo: "Pressão arterial", unidade: "mmHg" },
    { id: "hgt", rotulo: "HGT", titulo: "Glicemia capilar (HGT)", unidade: "mg/dL" },
];

const tempo = (data: string) => new Date(data).getTime();

const formatarEixo = (x: number) =>
    `${new Date(x).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} ${formatarHora(x)}`;

const pontosDe = (registros: SinaisVitais[], campo: keyof SinaisVitais) =>
    registros.flatMap((r) => {
        const valor = r[campo];
        return typeof valor === "number" ? [{ x: tempo(r.dtRegistro), y: valor }] : [];
    });

const valor = (v: number | null) => v ?? "-";

const PopUpEvolucao = (props: PopUpEvolucaoProps) => {
    const usuario = useAuthStore((s) => s.user);
    const [indicador, setIndicador] = useState<IndicadorEvolucao>(props.indicadorInicial);
    const [idExclusao, setIdExclusao] = useState<number | null>(null);
    const containerRef = useFocoModal<HTMLDivElement>(props.aberto);

    const [abertoAnterior, setAbertoAnterior] = useState(props.aberto);
    if (abertoAnterior !== props.aberto) {
        setAbertoAnterior(props.aberto);
        if (props.aberto) setIndicador(props.indicadorInicial);
    }

    useEscape(props.aberto && idExclusao === null, props.aoFechar);

    const registrosOrdenados = useMemo(
        () => [...props.registros].sort((a, b) => tempo(b.dtRegistro) - tempo(a.dtRegistro)), [props.registros]);

    const configuracao = INDICADORES.find((i) => i.id === indicador)!;

    const series = useMemo<SerieGrafico[]>(() => {
        if (indicador === "hgt") {
            return [{
                id: "hgt", rotulo: "HGT", cor: COR_PRIMARIA,
                pontos: props.coletasHgt.flatMap((c) => c.hgt === null ? [] : [{ x: tempo(c.dtColeta), y: c.hgt }]),
            }];
        }
        if (indicador === "pa") {
            return [
                { id: "sistolica", rotulo: "Sistólica", cor: COR_PRIMARIA, pontos: pontosDe(props.registros, "vlPaSistolica") },
                { id: "diastolica", rotulo: "Diastólica", cor: COR_SECUNDARIA, tracejada: true, pontos: pontosDe(props.registros, "vlPaDiastolica") },
            ];
        }
        return [{ id: indicador, rotulo: configuracao.titulo, cor: COR_PRIMARIA, pontos: pontosDe(props.registros, indicador) }];
    }, [indicador, props.registros, props.coletasHgt, configuracao.titulo]);

    const possuiPontos = series.some((s) => s.pontos.length > 0);

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen min-h-screen p-5 flex justify-center items-center z-50 transition-all duration-300 ease-out ${props.aberto ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
                onClick={(e) => { if (e.target === e.currentTarget) props.aoFechar(); }}>
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-evolucao"
                    className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col gap-4 outline-none w-full max-w-4xl max-h-[90vh] overflow-y-auto relative transform transition-all duration-300 ease-out max-md:p-4 ${props.aberto ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-4"}`}>
                    <button type="button" className="absolute top-4 right-4 cursor-pointer p-1 rounded-md hover:bg-gray-200"
                        aria-label="Fechar" onClick={props.aoFechar}>
                        <img src={fechar} alt="" className="h-6" />
                    </button>
                    <h2 id="titulo-evolucao" className="flex flex-row gap-3 items-center text-ink text-xl font-bold pr-10">
                        <span aria-hidden="true" className="barra" />
                        <img src={grafico} alt="" className="h-7" />
                        Evolução dos sinais vitais
                    </h2>

                    <div role="group" aria-label="Indicador exibido" className="flex flex-row flex-wrap gap-1.5">
                        {INDICADORES.map((i) => (
                            <button key={i.id} type="button" aria-pressed={indicador === i.id}
                                onClick={() => setIndicador(i.id)}
                                className={`text-sm px-3 py-1 rounded-md cursor-pointer border transition duration-100 ${indicador === i.id
                                    ? "bg-138CBD text-white border-transparent"
                                    : "bg-white text-ink border-gray-300 hover:bg-gray-100"}`}>
                                {i.rotulo}
                            </button>
                        ))}
                    </div>

                    <Activity mode={props.carregando ? "visible" : "hidden"}>
                        <img src={LoadingGifBlue} alt="Carregando registros..." className="h-40 self-center" />
                    </Activity>
                    <Activity mode={!props.carregando && !possuiPontos ? "visible" : "hidden"}>
                        <EmptyTable message={`Nenhum registro de ${configuracao.titulo.toLowerCase()} para este atendimento.`} titleClassName="text-base" />
                    </Activity>
                    <Activity mode={!props.carregando && possuiPontos ? "visible" : "hidden"}>
                        <div className="border border-gray-200 rounded-xl p-3">
                            <GraficoLinha titulo={configuracao.titulo} unidade={configuracao.unidade}
                                series={series} formatarX={formatarEixo} />
                        </div>
                    </Activity>

                    <Activity mode={!props.carregando && indicador !== "hgt" ? "visible" : "hidden"}>
                        <h3 className="text-sm font-bold text-ink">Registros de sinais vitais</h3>
                        {registrosOrdenados.length === 0 ? (
                            <p className="text-xs text-gray-500">Nenhum registro de sinais vitais.</p>
                        ) : (
                            <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                                <div className="max-h-72 overflow-auto">
                                    <table className="w-full border-collapse text-xs">
                                        <thead className="sticky top-0 z-10">
                                            <tr className="bg-138CBD text-white text-left">
                                                <th className="py-1.5 px-2 font-semibold">Data</th>
                                                <th className="py-1.5 px-2 font-semibold">NEWS2</th>
                                                <th className="py-1.5 px-2 font-semibold">T (°C)</th>
                                                <th className="py-1.5 px-2 font-semibold">FC</th>
                                                <th className="py-1.5 px-2 font-semibold">FR</th>
                                                <th className="py-1.5 px-2 font-semibold">SatO₂</th>
                                                <th className="py-1.5 px-2 font-semibold">PA</th>
                                                <th className="py-1.5 px-2 font-semibold max-md:hidden">Usuário</th>
                                                <th className="py-1.5 px-2 font-semibold text-center"><span className="sr-only">Excluir</span></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {registrosOrdenados.map((r, index) => {
                                                const podeExcluir = r.cdUsuario === usuario;
                                                return (
                                                    <tr key={r.cdSinaisVitais} className={`text-ink hover:bg-green-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-200"}`}>
                                                        <td className="py-1.5 px-2 whitespace-nowrap">{formatarDataHora(r.dtRegistro)}</td>
                                                        <td className="py-1.5 px-2 font-bold">{valor(r.escore)}</td>
                                                        <td className="py-1.5 px-2">{valor(r.vlTemperatura)}</td>
                                                        <td className="py-1.5 px-2">{valor(r.vlFreqCard)}</td>
                                                        <td className="py-1.5 px-2">{valor(r.vlFreqRes)}</td>
                                                        <td className="py-1.5 px-2">{valor(r.vlSatO2)}</td>
                                                        <td className="py-1.5 px-2 whitespace-nowrap">{valor(r.vlPaSistolica)}/{valor(r.vlPaDiastolica)}</td>
                                                        <td className="py-1.5 px-2 truncate max-w-24 max-md:hidden" title={r.nmUsuario ?? r.cdUsuario}>{r.cdUsuario}</td>
                                                        <td className="py-1.5 px-2 text-center">
                                                            <button type="button"
                                                                className={`p-1 rounded-md cursor-pointer disabled:cursor-not-allowed ${podeExcluir ? "hover:bg-red-300" : ""}`}
                                                                title={podeExcluir ? "Excluir registro" : "Não é possível excluir o registro de outro usuário!"}
                                                                aria-label={podeExcluir ? `Excluir registro de ${formatarDataHora(r.dtRegistro)}` : "Exclusão indisponível: registro de outro usuário"}
                                                                disabled={props.excluindo || !podeExcluir}
                                                                onClick={() => setIdExclusao(r.cdSinaisVitais)}>
                                                                <img src={lixeira} alt="" className={`h-4 ${podeExcluir ? "" : "invert-50"}`} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </Activity>
                    <Activity mode={!props.carregando && indicador === "hgt" ? "visible" : "hidden"}>
                        <p className="text-xs text-gray-500">As coletas de HGT estão listadas no bloco Glicemia Capilar (HGT).</p>
                    </Activity>
                </div>
            </section>

            <ModalConfirmacao
                aberto={idExclusao !== null}
                titulo="Excluir sinais vitais"
                texto="Tem certeza que deseja excluir este registro de sinais vitais?"
                textoConfirmar="Excluir"
                variante="perigo"
                ocupado={props.excluindo}
                aoCancelar={() => setIdExclusao(null)}
                aoConfirmar={() => { if (idExclusao !== null) props.aoExcluir(idExclusao); setIdExclusao(null); }} />
        </>
    );
};

export default PopUpEvolucao;
