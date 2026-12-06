import ContadorCaracteres from "../../shared/components/ContadorCaracteres";
import { Activity, useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { HeaderContext } from "../../shared/types/headerContext";
import type { Unidade, UnidadeResumo } from "../../api/types/unidade";
import type { ObservacaoUnidade, CreateObservacaoUnidadeRequest } from "../../api/types/observacao";
import EmptyTable from "../../shared/components/EmptyTable";
import UnidadeTable from "./components/UnidadeTable";
import RefreshButton from "../../shared/components/buttons/RefreshButton";
import PrintButton from "../../shared/components/buttons/PrintButton";
import { API_URL, abrirPdf, apiJson, notificarErro } from "../../api/client";
const UnidadeIcon = "/icons/casa-blue.webp";
const LoadingGif = "/gif/loading.gif";
import usePageConfig from "../../shared/hooks/usePageConfig";
const Doctorspana = "/images/Doctors-pana.webp";
import useToastfy from "../../shared/hooks/useToastfy";
const marcaPaginas = "/icons/marca-paginas.png";
const LoadingGifBlue = "/gif/loading-blue.gif";
const historico = "/icons/historia-white.png";
import PopUpHistoricoObs from "../../shared/components/PopUpHistoricoObs";
import MapaLeitos from "./components/MapaLeitos";
import type { Atendimento } from "../../api/types/atendimento";
import { gravarStorage, lerStorage } from "../../shared/utils/storage";

const LIMITE_OBSERVACAO = 2000;
const CHAVE_VISUALIZACAO = "VisualizacaoLeitos";

type Visualizacao = "tabela" | "mapa";

const UnidadePage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const idValido = !!id && /^\d+$/.test(id);
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento } = outletContext;
    const [situacao, setSituacao] = useState("todos");
    const [ocupacao, setOcupacao] = useState("todos");
    const [unidade, setUnidade] = useState<Unidade>({} as Unidade);
    const [unidades, setUnidades] = useState<UnidadeResumo[]>([]);
    const [obsUnidade, setObsUnidade] = useState<string>("");
    const [obsSalva, setObsSalva] = useState<string>("");
    const [isSavingObs, setIsSavingObs] = useState<boolean>(false);
    const [isShowHistoricoObs, setIsShowHistoricoObs] = useState(false);
    const { toAstError, toAstSuccess, toAstInfo, toAstWarning } = useToastfy();
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [visualizacao, setVisualizacao] = useState<Visualizacao>(() => lerStorage(CHAVE_VISUALIZACAO) === "mapa" ? "mapa" : "tabela");
    const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);

    const alterarVisualizacao = (nova: Visualizacao) => {
        setVisualizacao(nova);
        gravarStorage({ [CHAVE_VISUALIZACAO]: nova });
    };

    usePageConfig(unidade.descricao ? `Leitos - ${unidade.descricao}` : "Leitos", "casa-blue.ico");

    const [idAtual, setIdAtual] = useState(id);
    if (idAtual !== id) {
        setIdAtual(id);
        setUnidade({} as Unidade);
        setObsUnidade("");
        setObsSalva("");
        setAtendimentos([]);
    }

    const saveObsUnidade = async (obs: string) => {
        if (obs.trim() === '') {
            toAstInfo('Digite uma observação.');
            return;
        };
        if (obs.trim() === obsSalva.trim()) {
            toAstInfo('A observação não foi modificada.');
            return;
        }
        if (obs.length > LIMITE_OBSERVACAO) {
            toAstWarning(`A observação deve ter no máximo ${LIMITE_OBSERVACAO} caracteres.`);
            return;
        }
        setIsSavingObs(true);
        const resultado = await apiJson(`${API_URL}/observacoes-unidade`, {
            method: 'POST',
            body: JSON.stringify({ descricao: obs, unidade: Number(id) } satisfies CreateObservacaoUnidadeRequest)
        }, "Erro ao salvar observação da unidade. Tente novamente.");
        setIsSavingObs(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setObsSalva(obs);
        toAstSuccess('Observação salva com sucesso!');
    }

    const [versaoLeitos, setVersaoLeitos] = useState(0);
    const [versaoObs, setVersaoObs] = useState(0);

    useEffect(() => {
        if (!idValido) return;
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<Unidade>(`${API_URL}/unidades-internacao/${id}`, { signal: controle.signal },
                "Erro ao buscar Leitos. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            if (resultado.data) setUnidade(resultado.data);
        };
        carregar();
        return () => controle.abort();
    }, [id, idValido, versaoLeitos, iniciarCarregamento, finalizarCarregamento, toAstError]);

    useEffect(() => {
        if (!idValido || visualizacao !== "mapa") return;
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<Atendimento[]>(`${API_URL}/atendimentos/por-unidade?unidade=${id}`, { signal: controle.signal },
                "Erro ao buscar os pacientes da unidade. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setAtendimentos(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [id, idValido, visualizacao, versaoLeitos, iniciarCarregamento, finalizarCarregamento, toAstError]);

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<UnidadeResumo[]>(`${API_URL}/unidades-internacao/resumo/ativas`, { signal: controle.signal },
                "Erro ao buscar Unidades. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setUnidades(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [iniciarCarregamento, finalizarCarregamento, toAstError]);

    useEffect(() => {
        if (!idValido) return;
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<ObservacaoUnidade>(`${API_URL}/observacoes-unidade/ultima-por-unidade?unidade=${Number(id)}`,
                { signal: controle.signal }, "Erro ao buscar observações da unidade. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setObsUnidade(resultado.data?.descricao ?? '');
            setObsSalva(resultado.data?.descricao ?? '');
        };
        carregar();
        return () => controle.abort();
    }, [id, idValido, versaoObs, iniciarCarregamento, finalizarCarregamento, toAstError]);

    const handlePrint = async () => {
        setIsLoadingReport(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/unidades-internacao/${id}`, "Erro ao gerar relatório. Tente novamente.");
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsLoadingReport(false);
    }

    const filteredLeitos1 = situacao != "todos" ?
        unidade.leitos?.filter(leito => leito.status === situacao) : unidade.leitos;

    const filteredLeitos2 = ocupacao != "todos" ?
        filteredLeitos1?.filter(leito => leito.ocupacao === ocupacao) : filteredLeitos1;


    if (!idValido) {
        return (
            <main className="w-full flex flex-col justify-center items-center px-6 py-16 gap-4">
                <div role="alert" className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center gap-3 max-w-md text-center">
                    <h1 className="text-lg font-bold color-4E4E4E">Unidade não encontrada</h1>
                    <p className="text-sm color-4E4E4E">{`"${id ?? ""}" não é um código de unidade válido.`}</p>
                    <Link to="/unidades" className="bg-138CBD text-white py-1 px-4 text-sm rounded-md">Voltar para unidades</Link>
                </div>
            </main>
        );
    }

    return (
        <>
            <PopUpHistoricoObs isShow={isShowHistoricoObs} setIsShow={setIsShowHistoricoObs} unidade={id} endpoint="observacoes-unidade/por-unidade" parametro="unidade" onDeleteSuccess={() => setVersaoObs((v) => v + 1)} />
            <main className={`w-full max-w-[88rem] mx-auto flex flex-row justify-start items-start px-6 py-8 gap-6
                                max-md:flex-col max-lg:px-4 max-md:gap-5 `}>
                <h1 className="hidden flex-row gap-2 items-center color-4E4E4E text-2xl font-bold p-3 max-md:flex">
                    <p className="barra"></p>
                    <img src={UnidadeIcon}
                        alt={unidade.descricao}
                        className="h-7"
                        loading="lazy" />
                    {unidade.descricao}
                </h1>
                <section className="w-full md:w-72 lg:w-80 shrink-0 max-md:w-full">
                    <div className="flex flex-col w-full max-md:p-0">
                        <img src={Doctorspana} alt="Doctors" className="h-40 object-contain max-md:hidden" loading="lazy" />

                        <div className="flex flex-col gap-4 bg-white p-4 rounded-2xl shadow-lg">
                            <div className="flex flex-col gap-1 max-md:w-full">
                                <label htmlFor="unidade"
                                    className="color-4E4E4E text-sm font-bold"
                                >Unidade / UTI</label>
                                <select
                                    name="unidade"
                                    id="unidade"
                                    title="Unidade de Internação"
                                    className="color-4E4E4E bg-white border-BBBEC0 p-1 px-2 text-sm rounded-md cursor-pointer"
                                    value={Number(id)}
                                    onChange={(e) => navigate(`/unidades/${e.target.value}`)}>
                                    {unidades.map((unidade) => (
                                        <option key={unidade.id}
                                            value={unidade.id} >
                                            {unidade.descricao}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1 max-md:w-full">
                                <label htmlFor="observacoes"
                                    className="color-4E4E4E text-sm font-bold">Observações da  Unidade/UTI</label>
                                <textarea name="observacoes"
                                    id="observacoes"
                                    title="Observações da  Unidade/UTI"
                                    placeholder="Digite as observações aqui..."
                                    className="placeholder:text-sm placeholder:text-gray-300 p-2 border-BBBEC0 px-2 color-4E4E4E bg-white text-sm h-40 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed rounded-md"
                                    rows={5}
                                    value={obsUnidade}
                                    onChange={(e) => setObsUnidade(e.target.value)}
                                    maxLength={LIMITE_OBSERVACAO}
                                    aria-describedby="observacoes-contador"
                                    disabled={outletContext.isHeaderLoading}
                                />
                                <ContadorCaracteres id="observacoes-contador" atual={obsUnidade.length} maximo={LIMITE_OBSERVACAO} />
                            </div>
                            <div className="flex flex-row justify-between">
                                <button type="button"
                                    className="bg-138CBD text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed rounded-md"
                                    onClick={() => setIsShowHistoricoObs(true)}
                                    disabled={isSavingObs}>
                                    Histórico
                                    <img src={historico} alt="Histórico" className="h-3" loading="lazy" />
                                </button>

                                <button type="button"
                                    className="bg-15B46F text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed rounded-md"
                                    onClick={() => { saveObsUnidade(obsUnidade) }}
                                    disabled={outletContext.isHeaderLoading || isSavingObs || obsUnidade.trim() === '' || obsUnidade.trim() === obsSalva.trim()}>
                                    {isSavingObs ?
                                        (<img src={LoadingGif} alt='Loading...' className="loading h-4" loading="lazy" />) :
                                        (<>Salvar
                                            <img src={marcaPaginas} alt="Marcar Páginas" className="h-3" loading="lazy" />
                                        </>)}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="flex-1 w-full min-w-0 max-md:w-full">
                    <h1 className="flex-row gap-2 items-center mb-4 color-4E4E4E text-2xl font-bold p-3 flex max-md:hidden">
                        <p className="barra"></p>
                        <img src={UnidadeIcon}
                            alt={unidade.descricao}
                            className="h-7"
                            loading="lazy" />
                        {unidade.descricao}
                    </h1>
                    <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-md:p-3">
                        <div className="flex flex-row gap-4 items-end mb-4 border border-BBBEC0 py-4 px-5 flex-wrap rounded-xl">

                            <hgroup className="flex flex-col max-md:w-full">
                                <label htmlFor="status" className="color-4E4E4E text-sm font-bold">Status</label>
                                <select name="status" id="status"
                                    value={situacao}
                                    onChange={(e) => setSituacao(e.target.value)}
                                    className="border-BBBEC0 p-1 px-2  text-sm w-40 color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto rounded-md">
                                    <option value="todos">Todos</option>
                                    <option value="Ativo">Ativos</option>
                                    <option value="Inativo">Inativos</option>
                                </select>
                            </hgroup>

                            <hgroup className="flex flex-col max-md:w-full">
                                <label htmlFor="ocupacao" className="color-4E4E4E text-sm font-bold">Ocupação</label>
                                <select name="ocupacao" id="ocupacao"
                                    value={ocupacao}
                                    onChange={(e) => setOcupacao(e.target.value)}
                                    className="border-BBBEC0 p-1 px-2  text-sm w-40 color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto rounded-md">
                                    <option value="todos">Todas</option>
                                    <option value="Vago">Vago</option>
                                    <option value="Ocupado">Ocupado</option>
                                    <option value="Manutenção">Manutenção</option>
                                    <option value="Limpeza">Limpeza</option>
                                    <option value="Acompanhante">Acompanhante</option>
                                </select>
                            </hgroup>
                            <div role="group" aria-label="Visualização" className="flex flex-row rounded-md overflow-hidden border border-138CBD">
                                {(["tabela", "mapa"] as const).map((opcao) => (
                                    <button key={opcao} type="button" aria-pressed={visualizacao === opcao}
                                        onClick={() => alterarVisualizacao(opcao)}
                                        className={`text-sm px-3 py-1 cursor-pointer rounded-none ${visualizacao === opcao ? "bg-138CBD text-white" : "bg-white color-138CBD hover:bg-E5F3FD"}`}>
                                        {opcao === "tabela" ? "Tabela" : "Mapa"}
                                    </button>
                                ))}
                            </div>
                            <RefreshButton onClick={() => setVersaoLeitos((v) => v + 1)} />
                            <PrintButton onClick={handlePrint} isdisabled={unidade?.leitos?.length === 0 || isLoadingReport} isLoading={isLoadingReport} />
                        </div>
                        {outletContext.isHeaderLoading && <div className="w-full flex justify-center items-center">
                            <img src={LoadingGifBlue} alt='Loading...'
                                className="h-50" /></div>}
                        <Activity mode={!outletContext.isHeaderLoading && filteredLeitos2?.length === 0 ? "visible" : "hidden"} >
                            <EmptyTable message="Nenhum leito encontrado!" />
                        </Activity>
                        <Activity mode={!outletContext.isHeaderLoading &&
                            filteredLeitos2?.length > 0 ? "visible" : "hidden"}>
                            <>
                                <p className='text-sm color-4E4E4E w-full text-left mb-2'>Total de Leitos: {filteredLeitos2?.length}</p>
                                {visualizacao === "mapa" && <MapaLeitos leitos={filteredLeitos2 ?? []} atendimentos={atendimentos} />}
                                <div className={`w-full rounded-xl overflow-hidden border border-BBBEC0 ${visualizacao === "mapa" ? "hidden" : ""}`}>
                                    <table className="w-full border-collapse ">
                                        <thead className="sticky">
                                            <tr className="bg-138CBD text-white text-left">
                                                <th className="py-1.5 px-4 text-sm">Código</th>
                                                <th className="py-1.5 px-4 text-sm">Leito</th>
                                                <th className="py-1.5 px-4 text-sm max-lg:hidden">Status</th>
                                                <th className="py-1.5 px-4 text-sm max-md:hidden">Ocupação</th>
                                                <th className="py-1.5 px-4 text-sm hidden max-lg:block">Mais</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <UnidadeTable leitos={filteredLeitos2} />
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        </Activity>
                    </div>
                </section >
            </main >
        </>
    )
}

export default UnidadePage