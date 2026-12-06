import { formatarData, formatarHora } from "../utils/datas";
import useEscape from "../hooks/useEscape";
const historia = "/icons/historia.png";
import useToastfy from "../hooks/useToastfy";
import { useAuthStore } from "../../app/store/useAuthStore";
import React, { Activity, useCallback, useEffect, useState } from "react";
import { API_URL, apiJson, notificarErro } from "../../api/client";
import useFocoModal from "../hooks/useFocoModal";
import ModalConfirmacao from "./ModalConfirmacao";
import type { ObservacaoUnidade } from "../../api/types/observacao";

export type PopUpHistoricoObsProps = {
    isShow: boolean
    setIsShow: (isShow: boolean) => void
    unidade: string | undefined
    endpoint: string
    parametro: string
    onDeleteSuccess?: () => void
}
const setaParaBaixo = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
const lixeira = "/icons/lixeira.png";
const loadingPx = "/gif/loading-200px.gif";
const loading = "/gif/loading-blue.gif";
const fechar = "/icons/fechar.png";

const PopUpHistoricoObs = (props: PopUpHistoricoObsProps) => {
    const { isShow, setIsShow, unidade, endpoint, parametro } = props;
    const [rowSelected, setRowSelected] = useState<number | null>(null);
    const { toAstError, toAstSuccess } = useToastfy();
    const [obsUnidade, setObsUnidade] = useState<ObservacaoUnidade[]>([]);
    const user = useAuthStore((s) => s.user);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPopUpConfirm, setShowPopUpConfirm] = useState(false);
    const containerRef = useFocoModal<HTMLDivElement>(isShow);

    const [versao, setVersao] = useState(0);

    const fecharPopUp = useCallback(() => {
        setObsUnidade([]);
        setIsShow(false);
    }, [setIsShow]);

    const openDeleteConfirm = (id: number) => {
        setDeletingId(id);
        setShowPopUpConfirm(true);
    };

    const cancelarExclusao = () => {
        setDeletingId(null);
        setShowPopUpConfirm(false);
    };

    const deleteObs = async () => {
        if (!deletingId) return;
        setShowPopUpConfirm(false);
        setIsDeleting(true);
        const resultado = await apiJson(`${API_URL}/${endpoint.split("/")[0]}/${deletingId}`, { method: 'DELETE' },
            "Erro ao deletar observação.");
        setDeletingId(null);
        setIsDeleting(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        toAstSuccess("Observação deletada com sucesso.");
        setVersao((v) => v + 1);
        props.onDeleteSuccess?.();
    }

    useEffect(() => {
        if (!isShow || !unidade || unidade === '0') return;
        const controle = new AbortController();
        const carregar = async () => {
            setIsLoading(true);
            const resultado = await apiJson<ObservacaoUnidade[]>(`${API_URL}/${endpoint}?${parametro}=${unidade}`, { signal: controle.signal },
                "Erro ao buscar informações. Tente novamente.");
            if (controle.signal.aborted) return;
            setIsLoading(false);
            if (!resultado.ok) {
                notificarErro(resultado, toAstError);
                if (!resultado.naoAutorizado) fecharPopUp();
                return;
            }
            const lista = resultado.data ?? [];
            if (lista.length === 0) {
                fecharPopUp();
                return;
            }
            setObsUnidade(lista);
        };
        carregar();
        return () => {
            controle.abort();
            setIsLoading(false);
        };
    }, [isShow, unidade, endpoint, parametro, versao, fecharPopUp, toAstError]);

    useEscape(isShow && !showPopUpConfirm, fecharPopUp);

    return (
        <>
            <ModalConfirmacao
                aberto={showPopUpConfirm}
                titulo="Deletar observação"
                texto="Tem certeza que deseja deletar esta observação?"
                textoConfirmar="Deletar"
                variante="perigo"
                aoCancelar={cancelarExclusao}
                aoConfirmar={deleteObs} />
            <section className={`bg-black/50 fixed top-0 left-0 w-screen min-h-screen p-5 flex justify-center items-center z-50 transition-all duration-300 ease-out ${isShow ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) fecharPopUp();
                }}>
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-historico-obs"
                    className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 outline-none
                                max-w-xl relative max-h-[80vh] transform transition-all duration-300 ease-out ${isShow? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-4"}`}>
                    <button type="button" className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200"
                        aria-label="Fechar" onClick={fecharPopUp}>
                        <img src={fechar} alt="Fechar" className="h-5" />
                    </button>
                    <h1 id="titulo-historico-obs" className="flex flex-row gap-2 items-center color-4E4E4E text-xl w-full font-bold mb-3">
                        <p className="barra"></p>
                        <img src={historia} alt="Desenvolvedor"
                            className="h-7" />
                        Histórico de Observações
                    </h1>
                    <Activity mode={isLoading ? 'visible' : 'hidden'}>
                        <img src={loading} alt="Carregando" className="h-10" />
                    </Activity>
                    <Activity mode={!isLoading && obsUnidade.length > 0 ? 'visible' : 'hidden'}>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-full rounded-xl overflow-clip border border-BBBEC0">
                                <table className="w-full border-collapse min-w-70 max-h-80 overflow-y-auto block">
                                    <thead className="sticky">
                                        <tr className="bg-138CBD text-white text-left">
                                            <th className="py-1 px-3 text-sm">Data</th>
                                            <th className="py-1 px-3 text-sm">Hora</th>
                                            <th className="py-1 px-3 text-sm">Usuario</th>
                                            <th className="py-1 px-3 text-sm">Deletar</th>
                                            <th className="py-1 px-3 text-sm">Mais</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {obsUnidade.map((item, index) => (
                                            <React.Fragment key={item.id}>
                                                <tr className={`transition-all duration-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'
                                                    }`}>
                                                    <td className="py-1 px-3 text-sm">{formatarData(item.data)}</td>
                                                    <td className="py-1 px-3 text-sm">{formatarHora(item.data)}</td>
                                                    <td className="py-1 px-3 text-sm">{item.usuario.id}</td>
                                                    <td className="py-1 px-3 text-sm text-center">
                                                        <button type="button"
                                                            className={`p-1 rounded-md cursor-pointer disabled:cursor-not-allowed
                                                        ${item.usuario.id === user && item.id !== deletingId ? 'hover:bg-red-300' : ''}`}
                                                            onClick={() => openDeleteConfirm(item.id)}

                                                            {...item.usuario.id === user ? { title: "Deletar registro" } :
                                                                { title: "Não é possível deletar o registro de outro usuario!" }
                                                            }
                                                            disabled={item.usuario.id !== user || isDeleting}>

                                                            <Activity mode={isDeleting && item.id === deletingId ? 'hidden' : 'visible'}>
                                                                <img src={lixeira} alt="Lixeira" className={`h-4 ${item.usuario.id !== user ? 'invert-50' : ''}`} />
                                                            </Activity>
                                                            <Activity mode={isDeleting && item.id === deletingId ? 'visible' : 'hidden'}>
                                                                <img src={loadingPx} alt="Carregando" className={`h-4 ${item.usuario.id !== user ? 'invert-50' : ''}`} />
                                                            </Activity>
                                                        </button>
                                                    </td>
                                                    <td className="py-1 px-3 text-sm text-center">
                                                        <button type="button" className="hover:bg-gray-100 p-1 rounded-md cursor-pointer"
                                                            onClick={() => {
                                                                setRowSelected(rowSelected === item.id ? null : item.id);
                                                            }}
                                                            aria-label="Ver observação" aria-expanded={rowSelected === item.id}>
                                                            <img src={setaParaBaixo} alt="Visualizar" className={`h-3 ${rowSelected === item.id ? 'rotate-180' : ''}`} />
                                                        </button>
                                                    </td>
                                                </tr>
                                                <tr className={`transition-all duration-100 ${rowSelected === item.id ? 'table-row' : ''}
                                            ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                                                    <td colSpan={5} className="text-sm">
                                                        {rowSelected === item.id && (
                                                            <div className="flex flex-col p-2">
                                                                <p className="max-w-80">
                                                                    <strong>Observação: </strong>
                                                                    {item.descricao.trim()}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Activity>
                </div>
            </section>
        </>
    )
}

export default PopUpHistoricoObs