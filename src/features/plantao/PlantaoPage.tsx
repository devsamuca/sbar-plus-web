import { Activity, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { API_URL, apiJson, notificarErro } from "../../api/client";
import type { Atendimento } from "../../api/types/atendimento";
import type { ColetaHgt } from "../../api/types/coletaHgt";
import type { SinaisVitais } from "../../api/types/sinaisVitais";
import type { UnidadeResumo } from "../../api/types/unidade";
import EmptyTable from "../../shared/components/EmptyTable";
import PageTitle from "../../shared/components/PageTitle";
import RefreshButton from "../../shared/components/buttons/RefreshButton";
import usePageConfig from "../../shared/hooks/usePageConfig";
import useToastfy from "../../shared/hooks/useToastfy";
import type { HeaderContext } from "../../shared/types/headerContext";
import { formatarDataHora } from "../../shared/utils/datas";
import { gravarStorage, lerStorage } from "../../shared/utils/storage";
import {
    HGT_MAXIMO, HGT_MINIMO, LIMITE_HORAS_SINAIS_VITAIS, NEWS2_ATENCAO, NEWS2_CRITICO, ROTULOS_TIPO,
    calcularPendencias, compararPorPrioridade, executarComLimite,
} from "./utils/pendencias";
import type { DadosClinicos, PacientePlantao, TipoPendencia } from "./utils/pendencias";
import type { PassagemPlantao } from "../../api/types/passagemPlantao";
import RecebimentoPlantao from "./components/RecebimentoPlantao";
import { agruparPorAtendimento, buscarPassagensDaUnidade } from "./utils/passagemPlantao";

const iconeTitulo = "/icons/alerta.png";
const alertaBranco = "/icons/alerta-white.png";
const atencao = "/icons/atencao.png";
const verifica = "/icons/verifica.png";
const LoadingGifBlue = "/gif/loading-blue.gif";

const CHAVE_UNIDADE_SELECIONADA = "US";
const REQUISICOES_SIMULTANEAS = 4;
const TIPOS_RESUMO: TipoPendencia[] = ["news2", "hgt", "sbar", "recebimento", "sinaisVitais"];

const buscarDadosClinicos = async (atendimento: Atendimento, signal: AbortSignal): Promise<DadosClinicos> => {
    const [sinais, hgt] = await Promise.all([
        apiJson<SinaisVitais>(`${API_URL}/sinais-vitais/ultimo-por-atendimento/${atendimento.id}`, { signal }, ""),
        apiJson<ColetaHgt>(`${API_URL}/coletas-hgt/ultima-por-atendimento/${atendimento.id}`, { signal }, ""),
    ]);
    return {
        ultimoSinaisVitais: sinais.ok ? sinais.data : null,
        ultimaColetaHgt: hgt.ok ? hgt.data : null,
        falhou: !sinais.ok || !hgt.ok,
    };
};

const PlantaoPage = () => {
    const { iniciarCarregamento, finalizarCarregamento, isHeaderLoading } = useOutletContext<HeaderContext>();
    const { toAstError, toAstWarning } = useToastfy();
    const [unidades, setUnidades] = useState<UnidadeResumo[]>([]);
    const [unidadeSelecionada, setUnidadeSelecionada] = useState(() => lerStorage(CHAVE_UNIDADE_SELECIONADA) || "0");
    const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
    const [dadosClinicos, setDadosClinicos] = useState<Record<number, DadosClinicos>>({});
    const [verificados, setVerificados] = useState(0);
    const [filtro, setFiltro] = useState<TipoPendencia | null>(null);
    const [mostrarSemPendencia, setMostrarSemPendencia] = useState(false);
    const [versao, setVersao] = useState(0);
    const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);
    const [passagens, setPassagens] = useState<PassagemPlantao[] | null>(null);
    const [versaoPassagens, setVersaoPassagens] = useState(0);
    usePageConfig("Pendências do plantão", "paciente-blue.ico");

    const unidadeValida = unidadeSelecionada !== "0" && unidadeSelecionada !== "";

    const selecionarUnidade = (id: string) => {
        setUnidadeSelecionada(id);
        gravarStorage({ [CHAVE_UNIDADE_SELECIONADA]: id });
        setAtendimentos([]);
        setDadosClinicos({});
        setVerificados(0);
        setFiltro(null);
        setPassagens(null);
    };

    useEffect(() => {
        if (!unidadeValida) return;
        const controle = new AbortController();
        const carregar = async () => {
            const resultado = await buscarPassagensDaUnidade(unidadeSelecionada, controle.signal);
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setPassagens(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [unidadeSelecionada, unidadeValida, versao, versaoPassagens, toAstError]);

    const passagensPorAtendimento = useMemo(() => agruparPorAtendimento(passagens ?? []), [passagens]);

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            const resultado = await apiJson<UnidadeResumo[]>(`${API_URL}/unidades-internacao/resumo/ativas`, { signal: controle.signal },
                "Erro ao buscar unidades de internação. Tente novamente.");
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setUnidades(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [toAstError]);

    useEffect(() => {
        if (!unidadeValida) return;
        const controle = new AbortController();
        const { signal } = controle;
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<Atendimento[]>(`${API_URL}/atendimentos/por-unidade?unidade=${unidadeSelecionada}`,
                { signal }, "Erro ao buscar os pacientes da unidade. Tente novamente.");
            finalizarCarregamento();
            if (signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            const lista = resultado.data ?? [];
            setAtendimentos(lista);
            setDadosClinicos({});
            setVerificados(0);
            setAtualizadoEm(new Date());

            let falhas = 0;
            await executarComLimite(lista, REQUISICOES_SIMULTANEAS, async (atendimento) => {
                const dados = await buscarDadosClinicos(atendimento, signal);
                if (signal.aborted) return;
                if (dados.falhou) falhas++;
                setDadosClinicos((atual) => ({ ...atual, [atendimento.id]: dados }));
                setVerificados((n) => n + 1);
            }, signal);
            if (!signal.aborted && falhas > 0) {
                toAstWarning(`Não foi possível verificar sinais vitais e HGT de ${falhas} paciente(s).`);
            }
        };
        carregar();
        return () => controle.abort();
    }, [unidadeSelecionada, unidadeValida, versao, iniciarCarregamento, finalizarCarregamento, toAstError, toAstWarning]);

    const pacientes = useMemo<PacientePlantao[]>(() => {
        const agora = atualizadoEm?.getTime() ?? 0;
        return atendimentos
            .map((original) => {
                const atendimento = passagens === null ? original
                    : { ...original, recebidoNoPlantao: passagensPorAtendimento.has(original.id) };
                const dados = dadosClinicos[atendimento.id] ?? null;
                return { atendimento, dados, pendencias: calcularPendencias(atendimento, dados, agora) };
            })
            .sort(compararPorPrioridade);
    }, [atendimentos, dadosClinicos, atualizadoEm, passagens, passagensPorAtendimento]);

    const contagem = (tipo: TipoPendencia) => pacientes.filter((p) => p.pendencias.some((pend) => pend.tipo === tipo)).length;
    const comPendencia = pacientes.filter((p) => p.pendencias.length > 0);
    const visiveis = pacientes.filter((p) =>
        filtro ? p.pendencias.some((pend) => pend.tipo === filtro) : mostrarSemPendencia || p.pendencias.length > 0);
    const verificando = atendimentos.length > 0 && verificados < atendimentos.length;

    return (
        <main className="w-full flex flex-col justify-start items-center px-6 py-8 gap-6 max-lg:px-4">
            <section className="w-full max-w-6xl mx-auto">
                <PageTitle title="Pendências do plantão" path={iconeTitulo} />
                <div className="bg-white p-10 rounded-2xl shadow-lg w-full flex flex-col gap-5 max-md:p-3">
                    <div className="flex flex-row gap-4 items-end border border-BBBEC0 rounded-xl py-4 px-5 flex-wrap">
                        <div className="flex flex-col gap-1 max-md:w-full">
                            <label htmlFor="plantao-unidade" className="text-ink text-sm font-bold">Unidade / UTI</label>
                            <select id="plantao-unidade" value={unidadeSelecionada}
                                onChange={(e) => selecionarUnidade(e.target.value)}
                                className="text-ink bg-white border-BBBEC0 p-1 px-2 text-sm rounded-md cursor-pointer w-64 max-md:w-full">
                                <option value="0" disabled>Selecione a unidade</option>
                                {unidades.map((u) => <option key={u.id} value={u.id}>{u.descricao}</option>)}
                            </select>
                        </div>
                        <label className="flex flex-row gap-2 items-center text-sm text-ink cursor-pointer pb-1">
                            <input type="checkbox" checked={mostrarSemPendencia} disabled={filtro !== null}
                                onChange={(e) => setMostrarSemPendencia(e.target.checked)} />
                            Mostrar pacientes sem pendências
                        </label>
                        <RefreshButton onClick={() => setVersao((v) => v + 1)} isdisabled={!unidadeValida} />
                    </div>

                    <Activity mode={!unidadeValida ? "visible" : "hidden"}>
                        <EmptyTable message="Selecione uma unidade para ver as pendências do plantão." titleClassName="text-lg" />
                    </Activity>
                    <Activity mode={unidadeValida && isHeaderLoading && atendimentos.length === 0 ? "visible" : "hidden"}>
                        <img src={LoadingGifBlue} alt="Carregando pacientes..." className="h-50 self-center" />
                    </Activity>
                    <Activity mode={unidadeValida && !isHeaderLoading && atendimentos.length === 0 ? "visible" : "hidden"}>
                        <EmptyTable message="Nenhum paciente internado nesta unidade." titleClassName="text-lg" />
                    </Activity>

                    <Activity mode={unidadeValida && atendimentos.length > 0 ? "visible" : "hidden"}>
                        <div className="flex flex-row flex-wrap justify-between items-center gap-2 text-sm text-ink">
                            <p>
                                <strong>{comPendencia.length}</strong> de {pacientes.length} paciente(s) com pendência
                                {atualizadoEm && <span className="text-xs text-gray-500"> · atualizado em {formatarDataHora(atualizadoEm)}</span>}
                            </p>
                            {verificando && (
                                <p role="status" className="text-xs text-gray-500 flex items-center gap-2">
                                    <img src={LoadingGifBlue} alt="" className="h-5" />
                                    Verificando sinais vitais e HGT: {verificados} de {atendimentos.length}
                                </p>
                            )}
                        </div>

                        <div role="group" aria-label="Filtrar por tipo de pendência" className="grid grid-cols-5 gap-3 max-lg:grid-cols-3 max-md:grid-cols-2">
                            {TIPOS_RESUMO.map((tipo) => {
                                const total = contagem(tipo);
                                const ativo = filtro === tipo;
                                return (
                                    <button key={tipo} type="button" aria-pressed={ativo}
                                        onClick={() => setFiltro(ativo ? null : tipo)}
                                        className={`text-left rounded-xl border p-3 flex flex-col gap-1 cursor-pointer transition duration-100
                                            ${ativo ? "border-138CBD bg-E5F3FD" : "border-gray-200 hover:bg-gray-50"}`}>
                                        <span className="text-2xl font-bold text-ink">{total}</span>
                                        <span className="text-xs text-gray-500">{ROTULOS_TIPO[tipo]}</span>
                                    </button>
                                );
                            })}
                        </div>
                        {filtro && (
                            <p className="text-xs text-gray-500 -mt-2">
                                Filtrando por: <strong>{ROTULOS_TIPO[filtro]}</strong>.{" "}
                                <button type="button" className="underline cursor-pointer" onClick={() => setFiltro(null)}>Limpar filtro</button>
                            </p>
                        )}

                        {visiveis.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-6">
                                <img src={verifica} alt="" className="h-10" />
                                <p className="text-sm text-ink font-bold">
                                    {verificando ? "Nenhuma pendência encontrada até agora." : "Nenhuma pendência encontrada."}
                                </p>
                            </div>
                        ) : (
                            <ul className="flex flex-col gap-2">
                                {visiveis.map(({ atendimento, dados, pendencias }) => (
                                    <li key={atendimento.id} className="flex flex-col border border-gray-200 rounded-xl overflow-hidden">
                                        <Link to={`/pacientes/${atendimento.id}`}
                                            className="flex flex-row gap-4 items-start justify-between p-3 hover:bg-green-50 transition duration-100 max-md:flex-col max-md:gap-2">
                                            <div className="flex flex-col gap-0.5 min-w-0">
                                                <span className="text-sm font-bold text-ink truncate">{atendimento.paciente?.nome}</span>
                                                <span className="text-xs text-gray-500">
                                                    Leito {atendimento.leito?.descricao ?? atendimento.leito?.resumo ?? "-"} · Atendimento {atendimento.id}
                                                    {dados?.ultimoSinaisVitais && ` · Últimos sinais vitais: ${formatarDataHora(dados.ultimoSinaisVitais.dtRegistro)}`}
                                                </span>
                                            </div>
                                            <div className="flex flex-row flex-wrap gap-1.5 justify-end max-md:justify-start">
                                                {pendencias.length === 0 && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-ink">
                                                        {dados ? "Sem pendências" : "Verificando..."}
                                                    </span>
                                                )}
                                                {pendencias.map((p) => (
                                                    <span key={p.tipo}
                                                        className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap
                                                            ${p.gravidade === "critica" ? "bg-danger text-white" : "bg-amber-100 text-ink border border-amber-300"}`}>
                                                        <img src={p.gravidade === "critica" ? alertaBranco : atencao} alt="" className="h-3" />
                                                        <span className="sr-only">{p.gravidade === "critica" ? "Crítico:" : "Atenção:"}</span>
                                                        {p.texto}
                                                    </span>
                                                ))}
                                            </div>
                                        </Link>
                                        <div className="border-t border-gray-100 bg-gray-50 px-3 py-1.5">
                                            <RecebimentoPlantao atendimento={atendimento.id} nomePaciente={atendimento.paciente?.nome}
                                                passagens={passagensPorAtendimento.get(atendimento.id) ?? []}
                                                carregando={passagens === null}
                                                aoAlterar={() => setVersaoPassagens((v) => v + 1)} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <p className="text-xs text-gray-500">
                            Critérios: sem SBAR no plantão atual; paciente não recebido no plantão; NEWS2 ≥ {NEWS2_ATENCAO} (risco médio) ou ≥ {NEWS2_CRITICO} (risco alto);
                            sinais vitais há mais de {LIMITE_HORAS_SINAIS_VITAIS} h ou sem registro; último HGT abaixo de {HGT_MINIMO} ou acima de {HGT_MAXIMO} mg/dL.
                        </p>
                    </Activity>
                </div>
            </section>
        </main>
    );
};

export default PlantaoPage;
