import { formatarData, formatarHora } from "../../../shared/utils/datas";
import useEscape from "../../../shared/hooks/useEscape";
import { Activity, useState } from "react";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import useToastfy from "../../../shared/hooks/useToastfy";
import { API_URL, abrirPdf, notificarErro } from "../../../api/client";
import type { SbarResumo } from "../../../api/types/sbar";

export type PopUpPacientesAltaProps = {
    historico: SbarResumo[];
    isShow: boolean;
    setIsShow: (isShow: boolean) => void;
    isFetchingHistorico: boolean;
}
const fechar = "/icons/fechar.png";
const historia = "/icons/historia.png";
const impressora = "/icons/impressora.png";
const LoadingGifBlue = "/gif/loading-blue.gif";
const LoadingGif200px = "/gif/loading-200px.gif";

const PopUpPacientesAlta = (props: PopUpPacientesAltaProps) => {
    useEscape(props.isShow, () => props.setIsShow(false));
    const containerRef = useFocoModal<HTMLDivElement>(props.isShow);
    const { toAstError } = useToastfy();
    const [imprimindoId, setImprimindoId] = useState<number | null>(null);

    const handleImprimir = async (id: number) => {
        setImprimindoId(id);
        const resultado = await abrirPdf(`${API_URL}/relatorios/sbar/${id}`, "Erro ao gerar relatório do SBAR. Tente novamente.", `sbar-${id}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setImprimindoId(null);
    }

    return (
        <section
            className={`bg-black/50 fixed top-0 left-0 w-screen h-screen p-5 flex justify-center items-center z-50 transition-opacity ${props.isShow ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    props.setIsShow(false);
                }
            }}>
            <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-historico-alta"
                className="bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 max-w-md relative outline-none">
                <button type="button" className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200"
                    aria-label="Fechar" onClick={() => { props.setIsShow(false) }}>
                    <img src={fechar} alt="Fechar" className="h-5" />
                </button>
                <h1 id="titulo-historico-alta" className="flex flex-row gap-2 items-center color-4E4E4E text-xl w-full font-bold">
                    <p className="barra"></p><img src={historia} alt="Paciente com alta"
                        className="h-10" />
                    Histórico
                </h1>
                <Activity mode={props.isFetchingHistorico ? "visible" : "hidden"}>
                    <img src={LoadingGifBlue} alt='Loading...'
                        className="h-50" />
                </Activity>
                <Activity mode={!props.isFetchingHistorico && props.historico.length === 0 ? "visible" : "hidden"}>
                    <div className="flex flex-col items-center gap-2 px-20 max-md:px-10">
                        <p className="text-sm text-gray-500">Nenhum histórico encontrado.</p>
                    </div>
                </Activity>
                <Activity mode={props.historico.length > 0 && !props.isFetchingHistorico ? "visible" : "hidden"}>
                    <div className="w-full rounded-xl overflow-clip border border-BBBEC0">
                        <table className="w-full border-collapse min-w-70 max-h-80 overflow-y-auto block">
                            <thead className="sticky">
                                <tr className="bg-138CBD text-white text-left">
                                    <th className="py-1 px-3 text-sm">Data</th>
                                    <th className="py-1 px-3 text-sm">Hora</th>
                                    <th className="py-1 px-3 text-sm">Usuario</th>
                                    <th className="py-1 px-3 text-sm">Imprimir</th>
                                </tr>
                            </thead>
                            <tbody>
                                {props.historico.map((item, index) => (
                                    <tr key={item.id} className={`transition-all duration-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'
                                        }`}>
                                        <td className="py-1 px-3 text-sm">
                                            {formatarData(item.dataRegistro)}
                                        </td>
                                        <td className="py-1 px-3 text-sm">
                                            {formatarHora(item.dataRegistro)}
                                        </td>
                                        <td className="py-1 px-3 text-sm">
                                            {item.usuario.id}
                                        </td>
                                        <td className="py-1 px-3 text-sm text-center">
                                            <button type="button" className="hover:bg-blue-200 p-1 rounded-md cursor-pointer disabled:cursor-not-allowed"
                                                aria-label="Imprimir registro" disabled={imprimindoId !== null}
                                                onClick={() => handleImprimir(item.id)}>
                                                <img src={imprimindoId === item.id ? LoadingGif200px : impressora} alt="Visualizar" className="h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Activity>
            </div>
        </section>
    )
}

export default PopUpPacientesAlta