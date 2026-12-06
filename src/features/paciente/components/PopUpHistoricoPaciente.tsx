import { formatarData, formatarHora } from "../../../shared/utils/datas";
import useEscape from "../../../shared/hooks/useEscape";
import { Activity, useMemo, useState } from "react";
import ComparacaoSbar from "./ComparacaoSbar";
import { useAuthStore } from "../../../app/store/useAuthStore";
const fechar = "/icons/fechar.png";
const historia = "/icons/historia.png";
const impressora = "/icons/impressora.png";
const lixeira = "/icons/lixeira.png";
import EmptyTable from "../../../shared/components/EmptyTable";
const LoadingGifBlue = "/gif/loading-blue.gif";
const LoadingGif200px = "/gif/loading-200px.gif";
import useToastfy from "../../../shared/hooks/useToastfy";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import { API_URL, abrirPdf, notificarErro } from "../../../api/client";
import ModalConfirmacao from "../../../shared/components/ModalConfirmacao";
import type { SbarResumo } from "../../../api/types/sbar"

export type PopUpHistoricoPacienteProps = {
    historico: SbarResumo[]
    isShow: boolean
    setIsShow: (isShow: boolean) => void
    isDeleting: boolean
    deleteHistorico: (id: number) => void
}

const PopUpHistoricoPaciente = (props: PopUpHistoricoPacienteProps) => {
    const user = useAuthStore((s) => s.user);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [showPopUpConfirm, setShowPopUpConfirm] = useState(false);
    const { toAstError } = useToastfy();
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const containerRef = useFocoModal<HTMLDivElement>(props.isShow);
    const [comparando, setComparando] = useState<{ anterior: SbarResumo; atual: SbarResumo } | null>(null);
    const ordenado = useMemo(
        () => [...props.historico].sort((a, b) => new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime()),
        [props.historico]);
    const fecharModal = () => { setComparando(null); props.setIsShow(false); };

    const handleImprimir = async (id: string) => {
        setSelectedItemId(id);
        setIsLoadingReport(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/sbar/${id}`, "Erro ao gerar relatório do SBAR. Tente novamente.", `sbar-${id}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsLoadingReport(false);
        setSelectedItemId(null);
    }

    const cancelarExclusao = () => { setShowPopUpConfirm(false); setDeletingId(null); };

    useEscape(props.isShow && !showPopUpConfirm, () => comparando ? setComparando(null) : fecharModal());

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen min-h-screen p-5 flex justify-center items-center z-50 transition-all duration-300 ease-out ${props.isShow ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) fecharModal();
                }}>
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-historico-paciente"
                    className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-5 outline-none
                                w-full ${comparando ? "max-w-4xl" : "max-w-2xl"} min-h-[50vh] max-h-[85vh] relative transform transition-all duration-300 ease-out ${props.isShow ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-4"}`}>
                    <button type="button" className="absolute top-4 right-4 hover:cursor-pointer p-1 rounded-md hover:bg-gray-200"
                        aria-label="Fechar" onClick={fecharModal}>
                        <img src={fechar} alt="Fechar" className="h-6" />
                    </button>
                    <h1 id="titulo-historico-paciente" className="flex flex-row gap-3 items-center color-4E4E4E text-xl w-full font-bold">
                        <p className="barra"></p><img src={historia} alt="Desenvolvedor"
                            className="h-8" />
                        {comparando ? "Comparar SBAR" : "Histórico"}
                    </h1>
                    {comparando && (
                        <ComparacaoSbar anterior={comparando.anterior} atual={comparando.atual} aoVoltar={() => setComparando(null)} />
                    )}
                    <Activity mode={props.isDeleting && !comparando ? "visible" : "hidden"}>
                        <img src={LoadingGifBlue} alt='Loading...'
                            className="h-50" />
                    </Activity>
                    <Activity mode={props.historico.length === 0 && !props.isDeleting && !comparando ? "visible" : "hidden"}>
                        <EmptyTable message='Nenhum registro encontrado' titleClassName="text-lg" />
                    </Activity>
                    <Activity mode={props.historico.length > 0 && !props.isDeleting && !comparando ? "visible" : "hidden"}>
                        <div className="flex flex-col items-center gap-2 w-full flex-1 overflow-x-auto">
                            <div className="w-full rounded-xl overflow-clip border border-BBBEC0">
                                <table className="w-full border-collapse overflow-y-auto max-h-[65vh]">
                                    <thead className="sticky top-0 z-10">
                                        <tr className="bg-138CBD text-white text-left">
                                            <th className="py-1.5 px-3 text-sm font-semibold">Data</th>
                                            <th className="py-1.5 px-3 text-sm font-semibold">Hora</th>
                                            <th className="py-1.5 px-3 text-sm font-semibold">Usuario</th>
                                            <th className="py-1.5 px-3 text-sm font-semibold text-center">Comparar</th>
                                            <th className="py-1.5 px-3 text-sm font-semibold text-center">Imprimir</th>
                                            <th className="py-1.5 px-3 text-sm font-semibold text-center">Deletar</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ordenado.map((item, index) => (
                                            <tr key={item.id} className={`transition-all duration-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'
                                                }`}>
                                                <td className="py-1.5 px-3 text-sm">
                                                    {formatarData(item.dataRegistro)}
                                                </td>
                                                <td className="py-1.5 px-3 text-sm">
                                                    {formatarHora(item.dataRegistro)}
                                                </td>
                                                <td className="py-1.5 px-3 text-sm">
                                                    {item.usuario.id}
                                                </td>
                                                <td className="py-1.5 px-3 text-sm text-center">
                                                    {index < ordenado.length - 1 ? (
                                                        <button type="button" className="text-xs px-2 py-1 rounded-md border border-138CBD color-138CBD bg-white cursor-pointer hover:bg-E5F3FD whitespace-nowrap"
                                                            aria-label={`Comparar o SBAR de ${formatarData(item.dataRegistro)} ${formatarHora(item.dataRegistro)} com o anterior`}
                                                            onClick={() => setComparando({ anterior: ordenado[index + 1], atual: item })}>
                                                            Com anterior
                                                        </button>
                                                    ) : <span className="text-xs text-gray-500">Primeiro</span>}
                                                </td>
                                                <td className="py-1.5 px-3 text-sm text-center">
                                                    <button type="button" className="hover:bg-blue-200 p-1.5 rounded-md cursor-pointer" onClick={() => handleImprimir(item.id.toString())}>
                                                        <Activity mode={isLoadingReport && selectedItemId === item.id.toString() ? "visible" : "hidden"}>
                                                            <img src={LoadingGif200px} alt='Loading...' className="h-5" />
                                                        </Activity>
                                                        <Activity mode={isLoadingReport && selectedItemId === item.id.toString() ? "hidden" : "visible"}>
                                                            <img src={impressora} alt="Visualizar" className="h-5" />
                                                        </Activity>
                                                    </button>
                                                </td>
                                                <td className="py-1.5 px-3 text-sm text-center">
                                                    <button type="button"
                                                        className={`p-1.5 rounded-md cursor-pointer disabled:cursor-not-allowed
                                                            ${item.usuario.id !== user ? '' : 'hover:bg-red-300'}`}

                                                        {...item.usuario.id === user ? { title: "Deletar registro" } : { title: "Não é possível deletar o registro de outro usuario!" }}
                                                        onClick={() => { setShowPopUpConfirm(true); setDeletingId(item.id); }}
                                                        disabled={props.isDeleting || item.usuario.id !== user}>

                                                        <img src={lixeira} alt="Lixeira" className={`h-5 ${item.usuario.id !== user ? 'invert-50' : ''}`} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Activity>
                </div>
            </section>
            <ModalConfirmacao
                aberto={showPopUpConfirm}
                titulo="Deletar registro"
                texto="Tem certeza que deseja deletar este registro?"
                textoConfirmar="Deletar"
                variante="perigo"
                aoCancelar={cancelarExclusao}
                aoConfirmar={() => { if (deletingId !== null) props.deleteHistorico(deletingId); cancelarExclusao(); }} />
        </>
    )
}

export default PopUpHistoricoPaciente