import { comecaCom } from "../../shared/utils/texto";
import { useOutletContext } from "react-router-dom";
import type { HeaderContext } from "../../shared/types/headerContext";
import { Activity, useEffect, useState } from "react";
import PageTitle from "../../shared/components/PageTitle";
import EmptyTable from "../../shared/components/EmptyTable";
import OrigensTable from "./components/OrigensTable";
import RefreshButton from "../../shared/components/buttons/RefreshButton";
import { API_URL, apiJson, notificarErro } from "../../api/client";
const OrigemIcon = "/icons/instalacao-hospitalar-blue.webp";
import usePageConfig from "../../shared/hooks/usePageConfig";
import useToastfy from "../../shared/hooks/useToastfy";
const LoadingGifBlue = "/gif/loading-blue.gif";
import type { Origem } from "../../api/types/origem";

const OrigensPage = () => {
    usePageConfig("Origens de Atendimento", "casa-blue.ico");
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento } = outletContext;
    const [origens, setOrigens] = useState([] as Origem[]);
    const [origemName, setOrigemName] = useState("");
    const { toAstError } = useToastfy();

    const [versao, setVersao] = useState(0);

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<Origem[]>(`${API_URL}/origem-atendimento`, { signal: controle.signal },
                "Erro ao buscar origens. Tente novamente.");
            finalizarCarregamento();
            if (controle.signal.aborted) return;
            if (!resultado.ok) { setOrigens([]); notificarErro(resultado, toAstError); return; }
            setOrigens(resultado.data ?? []);
        };
        carregar();
        return () => controle.abort();
    }, [versao, iniciarCarregamento, finalizarCarregamento, toAstError]);

    const filteredOrigens = origens.filter(origem => {
        const matchesName = comecaCom(origem.descricao, origemName);
        return matchesName;
    });


    return (
        <>
            <main className={`w-full flex flex-col justify-start items-center px-6 py-8 gap-6 max-lg:px-4`}>
                <section className="w-full max-w-6xl mx-auto">
                    <PageTitle title="Origens de Atendimento" path={OrigemIcon} />
                    <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-md:p-3">
                        <div className="flex flex-row gap-4 items-end mb-4 border border-BBBEC0 py-4 px-5 flex-wrap rounded-xl">
                            <hgroup className="flex flex-col max-md:w-full">
                                <label htmlFor="origem" className="color-4E4E4E text-sm font-bold">Origem:</label>
                                <input type="text" name="origem" id="origem"
                                    className="border border-BBBEC0 px-2 py-1  w-60 text-sm color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto rounded-md"
                                    placeholder="Digite o nome da Origem..."
                                    disabled={outletContext.isHeaderLoading}
                                    value={origemName}
                                    onChange={(e) => setOrigemName(e.target.value.toUpperCase())}
                                    list="ORIGENS"
                                />
                            </hgroup>

                            <RefreshButton onClick={() => setVersao((v) => v + 1)} />
                        </div>
                        <div className="flex justify-center items-center flex-col gap-1 w-full">
                            <Activity mode={outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                                <img src={LoadingGifBlue} alt='Loading...'
                                    className="h-50" />
                            </Activity>

                            <Activity mode={!outletContext.isHeaderLoading &&
                                filteredOrigens.length === 0 ? "visible" : "hidden"} >
                                <EmptyTable message="Nenhuma Origem de Atendimento encontrada!" />
                            </Activity>

                            <Activity mode={!outletContext.isHeaderLoading &&
                                filteredOrigens.length > 0 ? "visible" : "hidden"}>
                                <OrigensTable origens={filteredOrigens} />
                            </Activity>
                        </div>
                    </div>
                </section>
            </main >
        </>
    )
}

export default OrigensPage
