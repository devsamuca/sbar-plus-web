import { comecaCom } from "../../shared/utils/texto";
import { useOutletContext } from "react-router-dom";
import type { HeaderContext } from "../../shared/types/headerContext";
import { Activity, useEffect, useState } from "react";
import PageTitle from "../../shared/components/PageTitle";
import EmptyTable from "../../shared/components/EmptyTable";
import UnidadesTable from "./components/UnidadesTable";
import RefreshButton from "../../shared/components/buttons/RefreshButton";
import PrintButton from "../../shared/components/buttons/PrintButton";
import { API_URL, abrirPdf, apiJson, notificarErro } from "../../api/client";
const UnidadeIcon = "/icons/casa-blue.webp";
import usePageConfig from "../../shared/hooks/usePageConfig";
import useToastfy from "../../shared/hooks/useToastfy";
const LoadingGifBlue = "/gif/loading-blue.gif";
import type { UnidadeResumo } from "../../api/types/unidade";

const UnidadesPage = () => {
    usePageConfig("Unidades de Internação", "casa-blue.ico");
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento } = outletContext;
    const [unidades, setUnidades] = useState([] as UnidadeResumo[]);
    const [unidadeName, setUnidadeName] = useState("");
    const [filterValue, setFilterValue] = useState("todas");
    const { toAstError } = useToastfy();
    const [isReportLoading, setIsReportLoading] = useState(false);

    const [versao, setVersao] = useState(0);

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<UnidadeResumo[]>(`${API_URL}/unidades-internacao/resumo`, { signal: controle.signal },
                "Erro ao buscar unidades. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { setUnidades([]); notificarErro(resultado, toAstError); return; }
            setUnidades(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [versao, iniciarCarregamento, finalizarCarregamento, toAstError]);

    const getReport = async () => {
        setIsReportLoading(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/unidades-internacao`, "Erro ao buscar relatório. Tente novamente.");
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsReportLoading(false);
    };

    const filteredUnidades = unidades.filter(unidade => {
        const matchesName = comecaCom(unidade.descricao, unidadeName);
        const matchesStatus = filterValue === 'todas' || unidade.status === filterValue;
        return matchesName && matchesStatus;
    });


    return (
        <>
            <main className={`w-full flex flex-col justify-start items-center px-6 py-8 gap-6 max-lg:px-4`}>
                <section className="w-full max-w-6xl mx-auto">
                    <PageTitle title="Unidades de Internação" path={UnidadeIcon} />
                    <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-md:p-3">
                        <div className="flex flex-row gap-4 items-end mb-4 border border-BBBEC0 py-4 px-5 flex-wrap rounded-xl">
                            <hgroup className="flex flex-col max-md:w-full">
                                <label htmlFor="unidade" className="color-4E4E4E text-sm font-bold">Unidade:</label>
                                <input type="text" name="unidade" id="unidade"
                                    className="border border-BBBEC0 px-2 py-1  w-60 text-sm color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto rounded-md"
                                    placeholder="Digite o nome da Unidade..."
                                    disabled={outletContext.isHeaderLoading}
                                    value={unidadeName}
                                    onChange={(e) => setUnidadeName(e.target.value.toUpperCase())}
                                    list="UNIDADES"
                                />
                            </hgroup>

                            <hgroup className="flex flex-col max-md:w-full">
                                <label htmlFor="filtro" className="color-4E4E4E text-sm font-bold">Filtro:</label>
                                <select name="filtro"
                                    id="filtro"
                                    className="border-BBBEC0 p-1 px-2  text-sm w-40 color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto rounded-md"
                                    value={filterValue}
                                    onChange={(e) => { setFilterValue(e.target.value); }}>
                                    <option value="todas">Todas</option>
                                    <option value="Ativo">Ativo</option>
                                    <option value="Inativo">Inativo</option>
                                </select>
                            </hgroup>
                            <RefreshButton onClick={() => setVersao((v) => v + 1)} />
                            <PrintButton onClick={getReport} isdisabled={filteredUnidades.length === 0} isLoading={isReportLoading} />
                        </div>
                        <div className="flex justify-center items-center flex-col gap-1 w-full">
                            <Activity mode={outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                                <img src={LoadingGifBlue} alt='Loading...'
                                    className="h-50" />
                            </Activity>

                            <Activity mode={!outletContext.isHeaderLoading &&
                                filteredUnidades.length === 0 ? "visible" : "hidden"} >
                                <EmptyTable message="Nenhuma Unidade de Internação ou UTI encontrada!" />
                            </Activity>

                            <Activity mode={!outletContext.isHeaderLoading &&
                                filteredUnidades.length > 0 ? "visible" : "hidden"}>
                                <UnidadesTable unidades={filteredUnidades} />
                            </Activity>
                        </div>
                    </div>
                </section>
            </main >
        </>
    )
}

export default UnidadesPage