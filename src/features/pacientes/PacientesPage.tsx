import ContadorCaracteres from "../../shared/components/ContadorCaracteres";
import { filtrarEOrdenarAtendimentos } from "./utils/ordenacao";
import { Activity, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { HeaderContext } from "../../shared/types/headerContext";
import type { Atendimento } from "../../api/types/atendimento";
import type { ObservacaoUnidade, CreateObservacaoUnidadeRequest } from "../../api/types/observacao";
import PageTitle from "../../shared/components/PageTitle";
import PacientesTable from "./components/PacientesTable";
import EmptyTable from "../../shared/components/EmptyTable";
import SaveButton from "../../shared/components/buttons/SaveButton";
import { API_URL, apiJson, notificarErro } from "../../api/client";
import { gravarStorage, lerStorage } from "../../shared/utils/storage";
const Doctorspana = "/images/Doctors-pana.webp";
const LoadingGifBlue = "/gif/loading-blue.gif";
const PacienteBlueIcon = "/icons/paciente-blue.webp";
const LoadingGif = "/gif/loading.gif";
import usePageConfig from "../../shared/hooks/usePageConfig";
import PacientesFilter from "./components/PacientesFilter";
import useToastfy from "../../shared/hooks/useToastfy";
const marcaPaginas = "/icons/marca-paginas.png";
const historico = "/icons/historia-white.png";
import PopUpHistoricoObs from "../../shared/components/PopUpHistoricoObs";
import type { UnidadeResumo } from "../../api/types/unidade";

const LIMITE_OBSERVACAO = 2000;

const CHAVE_UNIDADE_SELECIONADA = 'US';

const PacientesPage = () => {
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento } = outletContext;
    const [unidades, setUnidades] = useState([] as UnidadeResumo[]);
    const [unidadeSelecionada, setUnidadeSelecionada] = useState(() => lerStorage(CHAVE_UNIDADE_SELECIONADA) || '0');
    const [pacienteName, setPacienteName] = useState('');
    const [obsUnidade, setObsUnidade] = useState('');
    const [obsSalva, setObsSalva] = useState('');
    const [atendimentos, setAtendimentos] = useState([] as Atendimento[]);
    const [orderBy, setOrderBy] = useState('leito');
    const [isSavingObs, setIsSavingObs] = useState(false);
    const { toAstError, toAstSuccess, toAstInfo, toAstWarning } = useToastfy();
    const [isShowHistoricoObs, setIsShowHistoricoObs] = useState(false);
    usePageConfig("Pacientes Internados", "paciente-blue.ico");

    const SetUnidadeSelecionada = (unidadeId: string) => {
        setUnidadeSelecionada(unidadeId);
        gravarStorage({ [CHAVE_UNIDADE_SELECIONADA]: unidadeId });
        setObsUnidade('');
        setObsSalva('');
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
            method: "POST",
            body: JSON.stringify({ descricao: obs, unidade: Number(unidadeSelecionada) } satisfies CreateObservacaoUnidadeRequest)
        }, "Erro ao salvar observação. Tente novamente.");
        setIsSavingObs(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setObsSalva(obs);
        toAstSuccess("Observação salva com sucesso!");
    }

    const [versaoAtendimentos, setVersaoAtendimentos] = useState(0);
    const [versaoObs, setVersaoObs] = useState(0);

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
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            let endpoint = `${API_URL}/atendimentos/por-unidade`;
            if (unidadeSelecionada !== '0') {
                endpoint += `?unidade=${unidadeSelecionada}`;
            }
            const resultado = await apiJson<Atendimento[]>(endpoint, { signal: controle.signal }, "Erro ao buscar atendimentos. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { setAtendimentos([]); notificarErro(resultado, toAstError); return; }
            setAtendimentos(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [unidadeSelecionada, versaoAtendimentos, iniciarCarregamento, finalizarCarregamento, toAstError]);

    useEffect(() => {
        if (unidadeSelecionada == '') return;
        const controle = new AbortController();
        const carregar = async () => {
            const resultado = await apiJson<ObservacaoUnidade>(`${API_URL}/observacoes-unidade/ultima-por-unidade?unidade=${unidadeSelecionada}`,
                { signal: controle.signal }, "Erro ao buscar observação da unidade. Tente novamente.");
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
            setObsUnidade(resultado.data?.descricao || '');
            setObsSalva(resultado.data?.descricao || '');
        };
        carregar();
        return () => controle.abort();
    }, [unidadeSelecionada, versaoObs, toAstError]);

    const filteredAtendimentos = filtrarEOrdenarAtendimentos(atendimentos, pacienteName, orderBy);

    return (
        <>
            <PopUpHistoricoObs isShow={isShowHistoricoObs}
                setIsShow={setIsShowHistoricoObs}
                unidade={unidadeSelecionada}
                endpoint="observacoes-unidade/por-unidade"
                parametro="unidade"
                onDeleteSuccess={() => setVersaoObs((v) => v + 1)} />
            <main className={`w-full max-w-[88rem] mx-auto flex flex-row justify-start items-start px-6 py-8 gap-6
                                max-md:flex-col max-md:items-center max-lg:px-4 max-md:gap-5`}>
                <section className="w-full md:w-72 lg:w-80 shrink-0 max-md:w-full">
                    <h1 className="hidden flex-row gap-2 items-center color-4E4E4E text-2xl font-bold p-3 mb-4 max-md:flex">
                        <p className="barra"></p>
                        <img src={PacienteBlueIcon} alt={`Pacientes`} className="h-7" loading="lazy" />
                        Pacientes Internados
                    </h1>
                    <div className="flex flex-col w-full max-md:p-0">
                        <img src={Doctorspana} alt="Doctors"
                            className="h-40 object-contain max-md:hidden" loading="lazy" />

                        <div className="flex flex-col gap-4 bg-white p-4 rounded-2xl shadow-lg">
                            <div className="flex flex-col gap-1">
                                <label htmlFor="unidade"
                                    className="color-4E4E4E text-sm font-bold"
                                >Unidade / UTI</label>
                                <select
                                    name="unidade"
                                    id="unidade"
                                    title="Unidade de Internação"
                                    value={unidadeSelecionada}
                                    className="color-4E4E4E bg-white border-BBBEC0 p-1 px-2  text-sm rounded-md cursor-pointer"
                                    onChange={(e) => SetUnidadeSelecionada(e.target.value)}>
                                    <option value="0">Todas</option>
                                    {unidades.map((unidade: UnidadeResumo) => (
                                        <option value={unidade.id} key={unidade.id}>
                                            {unidade.descricao}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className={`flex flex-col gap-1 ${isSavingObs || unidadeSelecionada === '0' ? 'pointer-events-none opacity-50' : ''}`}>
                                <label htmlFor="observacoes"
                                    className="color-4E4E4E text-sm font-bold">Observações da  Unidade/UTI</label>
                                <textarea name="observacoes"
                                    id="observacoes"
                                    title="Observações da  Unidade/UTI"
                                    placeholder="Digite as observações aqui..."
                                    value={obsUnidade}
                                    onChange={(e) => setObsUnidade(e.target.value)}
                                    disabled={isSavingObs || unidadeSelecionada === '0'}
                                    maxLength={LIMITE_OBSERVACAO}
                                    aria-describedby="observacoes-contador"
                                    className="placeholder:text-sm placeholder:text-gray-300 p-2 border-BBBEC0 px-2  
                                color-4E4E4E bg-white text-sm h-40 resize-none rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    rows={5} />
                                <ContadorCaracteres id="observacoes-contador" atual={obsUnidade.length} maximo={LIMITE_OBSERVACAO} />
                            </div>
                            <div className="flex flex-row justify-between">
                                <button type="button"
                                    className="bg-138CBD text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed rounded-md"
                                    onClick={() => setIsShowHistoricoObs(true)}
                                    disabled={unidadeSelecionada === '0' || isSavingObs}>
                                    Histórico
                                    <img src={historico} alt="Histórico" className="h-3" loading="lazy" />
                                </button>
                                <SaveButton
                                    onClick={() => saveObsUnidade(obsUnidade)}
                                    isdisabled={isSavingObs || unidadeSelecionada === '0' || obsUnidade.trim() === obsSalva.trim()}
                                    text={
                                        isSavingObs ? (
                                            <img src={LoadingGif} alt='Loading...' className="loading h-4" loading="lazy" />
                                        ) : (
                                            <>
                                                Salvar
                                                <img src={marcaPaginas} alt="Salvar" className="h-3" loading="lazy" />
                                            </>
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </section>
                <section className="flex-1 w-full min-w-0 max-md:w-full">
                    <div>
                        <hgroup className="flex flex-row gap-2 items-center max-md:hidden">
                            <PageTitle title="Pacientes Internados" path={PacienteBlueIcon} />
                        </hgroup>

                        <div className="bg-white p-6 rounded-2xl shadow-lg max-md:p-3">
                            <PacientesFilter
                                pacienteName={pacienteName}
                                setPacienteName={setPacienteName}
                                orderBy={orderBy}
                                setOrderBy={setOrderBy}
                                atendimentos={atendimentos}
                                getAtendimentos={() => setVersaoAtendimentos((v) => v + 1)}
                                unidadeId={unidadeSelecionada}
                                type='unidade'
                            />

                            <div className="flex justify-center items-center flex-col gap-1">
                                <Activity mode={outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                                    <img src={LoadingGifBlue} alt='Loading...'
                                        className="h-50" />
                                </Activity>

                                <Activity mode={filteredAtendimentos.length === 0 && !outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                                    <EmptyTable message="Nenhum Paciente encontrado!" />
                                </Activity>
                                <Activity mode={filteredAtendimentos.length > 0 &&
                                    !outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                                    <>
                                        <p className='text-sm color-4E4E4E w-full text-left'>Total de pacientes: {filteredAtendimentos.length}</p>
                                        <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                                            <table className="w-full border-collapse ">
                                                <thead className="sticky" >
                                                    <tr className="bg-138CBD text-white text-left">
                                                        <th className="py-1.5 px-4 text-sm">Atendimento</th>
                                                        <th className="py-1.5 px-4 text-sm">Nome</th>
                                                        <th className="py-1.5 px-4 text-sm text-center">Escore</th>
                                                        <th className="py-1.5 px-4 text-sm max-md:hidden">Leito</th>
                                                        <th className="py-1.5 px-4 text-sm max-xl:hidden">Data</th>
                                                        <th className="py-1.5 px-4 text-sm max-lg:hidden text-center">Status</th>
                                                        <th className="py-1.5 px-4 text-sm max-lg:hidden text-center">Atualizado</th>
                                                        <th className="py-1.5 px-4 text-sm hidden max-lg:block">Mais</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <PacientesTable filteredAtendimentos={filteredAtendimentos} />
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                </Activity>
                            </div>

                        </div>
                    </div>
                </section>
            </main >
        </>
    )
}

export default PacientesPage