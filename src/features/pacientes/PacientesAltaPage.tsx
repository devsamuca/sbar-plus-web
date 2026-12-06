import { Activity, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { HeaderContext } from "../../shared/types/headerContext";
import type { Atendimento } from "../../api/types/atendimento";
import PageTitle from "../../shared/components/PageTitle";
import EmptyTable from "../../shared/components/EmptyTable";
import RefreshButton from "../../shared/components/buttons/RefreshButton";
import PacientesAltaTable from "./components/PacientesAltaTable";
import { API_URL, apiJson, notificarErro } from "../../api/client";
import Paginacao, { TAMANHO_PAGINA } from "../../shared/components/Paginacao";
const PacienteIcon = "/icons/paciente-blue.webp";
import usePageConfig from "../../shared/hooks/usePageConfig";
import useToastfy from "../../shared/hooks/useToastfy";
import PopUpPacientesAlta from "./components/PopUpPacientesAlta";
import type { SbarResumo } from "../../api/types/sbar";
const LoadingGifBlue = "/gif/loading-blue.gif";
import { dataIsoLocal, isDataIsoFutura, isDataIsoValida } from "../../shared/utils/datas";
import { comecaCom } from "../../shared/utils/texto";

const PacientesAltaPage = () => {
    const [nome, setNome] = useState("");
    const [dataAlta, setDataAlta] = useState<string>(dataIsoLocal());
    const [dataDigitada, setDataDigitada] = useState<string>(dataIsoLocal());
    const [page, setPage] = useState(1);
    const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento } = outletContext;
    const { toAstError } = useToastfy();
    const [isPopUpVisible, setIsPopUpVisible] = useState(false);
    const [historico, setHistorico] = useState<SbarResumo[]>([]);
    const [isFetchingHistorico, setIsFetchingHistorico] = useState(false);
    usePageConfig("Pacientes com Alta", "paciente-blue.ico");

    const [versao, setVersao] = useState(0);

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            let query = `?pagina=${page}`;
            if (dataAlta) {
                query += `&dataAlta=${dataAlta}`;
            }
            const resultado = await apiJson<Atendimento[]>(`${API_URL}/atendimentos/alta${query}`, { signal: controle.signal },
                "Erro ao buscar pacientes com alta. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { setAtendimentos([]); notificarErro(resultado, toAstError); return; }
            setAtendimentos(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [page, dataAlta, versao, iniciarCarregamento, finalizarCarregamento, toAstError]);

    const getHistorico = async (atendimento: string) => {
        setHistorico([]);
        setIsFetchingHistorico(true);
        const resultado = await apiJson<SbarResumo[]>(`${API_URL}/sbar/resumo-por-atendimento/${atendimento}`, {},
            "Erro ao buscar histórico do paciente. Tente novamente.");
        setIsFetchingHistorico(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setHistorico(resultado.data ?? []);
    }


    const filteredAtendimentos = atendimentos.filter((atendimento) => {
        return comecaCom(atendimento.paciente?.nome, nome);
    });

    const canGoNext = atendimentos.length >= TAMANHO_PAGINA;
    return (
        <>
            <PopUpPacientesAlta
                isFetchingHistorico={isFetchingHistorico}
                isShow={isPopUpVisible}
                setIsShow={setIsPopUpVisible}
                historico={historico}
            />
            <main className={`w-full flex flex-col justify-start items-center px-6 py-8 gap-6 max-lg:px-4`}>

                <div className="w-full max-w-6xl mx-auto">
                    <PageTitle title="Pacientes com Alta" path={PacienteIcon} />

                    <section className="bg-white p-10 rounded-2xl shadow-lg flex flex-col gap-2 max-md:p-2">

                        <div className="flex gap-4 items-end mb-2 border border-BBBEC0 py-4 px-5 flex-wrap rounded-xl">

                            <div className="flex flex-col text-sm color-4E4E4E max-md:w-full">
                                <label htmlFor="nome">Nome do paciente</label>
                                <input
                                    type="text"
                                    id="nome"
                                    placeholder="Digite o nome..."
                                    className="border border-BBBEC0 px-2 py-1 text-sm w-60 disabled:cursor-not-allowed max-md:w-full rounded-md"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value.toUpperCase())}
                                    disabled={outletContext.isHeaderLoading || atendimentos.length === 0}
                                />
                            </div>

                            <div className="flex flex-col text-sm color-4E4E4E max-md:w-full">
                                <label htmlFor="alta">Data da Alta</label>
                                <input
                                    type="date"
                                    id="alta"
                                    className="border border-BBBEC0 px-2 py-1 text-sm disabled:cursor-not-allowed rounded-md"
                                    value={dataDigitada}
                                    max={dataIsoLocal()}
                                    aria-invalid={!isDataIsoValida(dataDigitada) || undefined}
                                    onChange={(e) => {
                                        const valor = e.target.value;
                                        setDataDigitada(valor);
                                        if (!isDataIsoValida(valor)) return;
                                        if (isDataIsoFutura(valor)) {
                                            toAstError("A data de alta não pode ser futura.");
                                            setDataDigitada(dataAlta);
                                            return;
                                        }
                                        setDataAlta(valor);
                                        setPage(1);
                                    }}
                                    onBlur={() => {
                                        if (!isDataIsoValida(dataDigitada)) {
                                            toAstError("Data de alta inválida. A última data válida foi mantida.");
                                            setDataDigitada(dataAlta);
                                        }
                                    }}
                                />
                            </div>
                            <RefreshButton onClick={() => setVersao((v) => v + 1)} />
                        </div>

                        <div className="flex flex-col items-center gap-1">

                            <Activity mode={outletContext.isHeaderLoading ? "visible" : "hidden"}>
                                <img src={LoadingGifBlue} alt='Loading...'
                                    className="h-50" />
                            </Activity>

                            <Activity mode={!outletContext.isHeaderLoading && filteredAtendimentos.length > 0 ? "visible" : "hidden"}>
                                <p className='text-sm color-4E4E4E w-full text-left'>Total de pacientes: {filteredAtendimentos.length}</p>
                                <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                                    <table className="w-full border-collapse">
                                        <thead className="sticky" >
                                            <tr className="bg-138CBD text-white text-left">
                                                <th className="py-1.5 px-4 text-sm">Atendimento</th>
                                                <th className="py-1.5 px-4 text-sm">Nome</th>
                                                <th className="py-1.5 px-4 text-sm max-md:hidden">Data Alta</th>
                                                <th className="py-1.5 px-4 text-sm max-md:hidden">Hora Alta</th>
                                                <th className="py-1.5 px-4 text-sm max-md:hidden">Motivo</th>
                                                <th className="py-1.5 px-4 text-sm hidden max-md:block">Mais</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <PacientesAltaTable getHistorico={getHistorico} atendimentos={filteredAtendimentos} setIsShow={setIsPopUpVisible} />
                                        </tbody>
                                    </table>
                                </div>
                            </Activity>
                            <Activity mode={!outletContext.isHeaderLoading && filteredAtendimentos.length === 0 ? "visible" : "hidden"}>
                                <EmptyTable message={"Nenhum paciente encontrado"} />
                            </Activity>
                        </div>

                        <Paginacao pagina={page} podeAvancar={canGoNext} aoMudarPagina={setPage}
                            desabilitado={outletContext.isHeaderLoading} />
                    </section>
                </div>
            </main>
        </>
    );
};

export default PacientesAltaPage;