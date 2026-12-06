import ContadorCaracteres from "../../../shared/components/ContadorCaracteres";
import React, { useEffect, useRef, useState } from "react"
import { Activity } from "react";
const sinalDeSetaParaBaixoParaNavegar = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
import type { Origem } from "../../../api/types/origem";
import type { ObservacaoOrigem, CreateObservacaoOrigemRequest } from "../../../api/types/observacao";
import { API_URL, apiJson, notificarErro } from "../../../api/client";
import useToastfy from "../../../shared/hooks/useToastfy";
const LoadingGifBlue = "/gif/loading-blue.gif";

const LIMITE_OBSERVACAO = 2000;

const OrigensTable = (props: { origens: Origem[] }) => {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [obsTexto, setObsTexto] = useState("");
    const [isLoadingObs, setIsLoadingObs] = useState(false);
    const [isSavingObs, setIsSavingObs] = useState(false);

    const { toAstError, toAstSuccess, toAstInfo, toAstWarning } = useToastfy();
    const controleObsRef = useRef<AbortController | null>(null);

    useEffect(() => () => controleObsRef.current?.abort(), []);

    const getObsOrigem = async (origemId: number) => {
        controleObsRef.current?.abort();
        const controle = new AbortController();
        controleObsRef.current = controle;
        setIsLoadingObs(true);
        setObsTexto("");
        const resultado = await apiJson<ObservacaoOrigem>(`${API_URL}/observacoes-origem/ultima-por-origem?origem=${origemId}`, { signal: controle.signal },
            "Erro ao buscar observação da origem. Tente novamente.");
        if (controle.signal.aborted) return;
        setIsLoadingObs(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setObsTexto(resultado.data?.descricao || '');
    };

    const saveObsOrigem = async (origemId: number | null) => {
        if (origemId === null) return;
        if (obsTexto.trim() === '') {
            toAstInfo('Digite uma observação.');
            return;
        }
        if (obsTexto.length > LIMITE_OBSERVACAO) {
            toAstWarning(`A observação deve ter no máximo ${LIMITE_OBSERVACAO} caracteres.`);
            return;
        }
        setIsSavingObs(true);
        const resultado = await apiJson(`${API_URL}/observacoes-origem`, {
            method: 'POST',
            body: JSON.stringify({ descricao: obsTexto, origem: origemId } satisfies CreateObservacaoOrigemRequest)
        }, "Erro ao salvar observação da origem. Tente novamente.");
        setIsSavingObs(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        toAstSuccess("Observação da origem salva com sucesso!");
    };

    const toggleRow = (origemId: number | null) => {
        if (origemId === null) return;
        if (expandedId === origemId) {
            controleObsRef.current?.abort();
            setIsLoadingObs(false);
            setExpandedId(null);
            setObsTexto("");
        } else {
            setExpandedId(origemId);
            getObsOrigem(origemId);
        }
    };

    return (
        <>
            <>
                <p className='text-sm color-4E4E4E w-full text-left'>Total de Origens: {props.origens.length}</p>
                <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                    <table className="w-full border-collapse ">
                        <thead className="sticky">
                            <tr className="bg-138CBD text-white text-left">
                                <th className="py-1.5 px-4 text-sm">Código</th>
                                <th className="py-1.5 px-4 text-sm">Descrição</th>
                                <th className="py-1.5 px-4 text-sm hidden max-md:block">Mais</th>
                            </tr>
                        </thead>
                        <tbody>
                            {props.origens.map((origem, index) => (
                                <React.Fragment key={origem.id}>
                                    <tr className={`transition-all duration-100 hover:bg-green-200 cursor-pointer
                                        ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}
                                        ${expandedId === origem.id ? 'bg-green-100' : ''}`}
                                        onClick={() => toggleRow(origem.id)}>
                                        <td className="py-1.5 px-4 text-sm color-4E4E4E">{origem.id}</td>
                                        <td className="py-1.5 px-4 text-sm color-4E4E4E max-md:hidden">{origem.descricao}</td>
                                        <td className="py-1.5 px-4 text-sm hidden max-md:block">
                                            <button type="button" className="text-white py-1 px-2 rounded-md text-sm">
                                                <img src={sinalDeSetaParaBaixoParaNavegar} alt="Seta" className={`h-2 ${expandedId === origem.id ? 'rotate-180' : ''}`} />
                                            </button>
                                        </td>
                                    </tr>

                                    {expandedId === origem.id && (
                                        <tr className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                                            <td colSpan={3}>
                                                <div className="flex gap-2 flex-col p-4 inset-shadow" onClick={(e) => e.stopPropagation()}>
                                                    <Activity mode={isLoadingObs ? 'visible' : 'hidden'}>
                                                        <div className="flex justify-center items-center py-4">
                                                            <img src={LoadingGifBlue} alt='Loading...' className="h-10" />
                                                        </div>
                                                    </Activity>

                                                    <Activity mode={!isLoadingObs ? 'visible' : 'hidden'}>
                                                        <label htmlFor={`obs-origem-${origem.id}`}
                                                            className="color-4E4E4E text-sm font-bold">Observações da Origem</label>
                                                        <textarea
                                                            id={`obs-origem-${origem.id}`}
                                                            className="border border-BBBEC0 px-2 py-1 w-full text-sm color-4E4E4E resize-none disabled:cursor-not-allowed rounded-md"
                                                            rows={3}
                                                            value={obsTexto}
                                                            onChange={(e) => setObsTexto(e.target.value)}
                                                            title="Observações da Origem"
                                                            placeholder="Digite a observação..."
                                                            disabled={isSavingObs}
                                                            maxLength={LIMITE_OBSERVACAO}
                                                        />
                                                        <ContadorCaracteres atual={obsTexto.length} maximo={LIMITE_OBSERVACAO} />
                                                        <div className="flex justify-end">
                                                            <button
                                                                type="button"
                                                                className="bg-138CBD text-white text-sm py-1.5 px-4 cursor-pointer transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed disabled:opacity-50 rounded-md"
                                                                onClick={() => saveObsOrigem(origem.id)}
                                                                disabled={isSavingObs}>
                                                                {isSavingObs ? 'Salvando...' : 'Salvar'}
                                                            </button>
                                                        </div>
                                                    </Activity>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}

                        </tbody>
                    </table>
                </div>
            </>
        </>
    )
}

export default OrigensTable
