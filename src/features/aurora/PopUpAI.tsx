import useEscape from "../../shared/hooks/useEscape";
const AIGif = "/gif/Robot-Bot 3D.gif";
import { lerErroApi } from "../../api/erros";
import { Activity, useCallback, useEffect, useRef, useState } from "react";
import { API_URL, apiFetch } from "../../api/client";
import useFocoModal from "../../shared/hooks/useFocoModal";
const fechar = "/icons/fechar.png";
import type { AnaliseAtendimentoResponse, AnaliseClinica } from "../../api/types/ia";

export type PopUpAIProps = {
    isShow : boolean
    setIsShow : (isShow: boolean) => void
    atendimento: string
    possuiSbar: boolean
    versaoSbar: string
}
const estrelas = "/icons/estrelas-de-natal-blue.png";

const paraTexto = (valor: unknown): string => {
    if (Array.isArray(valor)) {
        return valor.filter(v => v !== null && v !== undefined && String(v).trim() !== "")
            .map(String).join(". ");
    }
    if (typeof valor === "string") return valor.trim();
    if (valor && typeof valor === "object") return Object.values(valor).map(String).join(". ");
    return "";
};

const PopUpAI = (props: PopUpAIProps) => {
    const { isShow, setIsShow, atendimento, possuiSbar, versaoSbar } = props;
    const [erro, setErro] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [resposta, setResposta] = useState<AnaliseClinica>({} as AnaliseClinica);
    const cacheRef = useRef(new Map<string, AnaliseClinica>());
    const chaveCache = `${atendimento}|${versaoSbar}`;
    const containerRef = useFocoModal<HTMLDivElement>(isShow && !isLoading);

    const getAIResponse = useCallback(async (idAtendimento: string, chave: string, signal?: AbortSignal) => {
        setErro(null);
        setResposta({} as AnaliseClinica);
        setIsLoading(true);
        try {
            const response = await apiFetch(`${API_URL}/ia?atendimento=${idAtendimento}`, {
                method: 'GET',
                signal
            });

            if (response.status === 401) return;

            if (!response.ok) {
                const padrao = response.status === 503 || response.status === 502
                    ? "Serviço de análise temporariamente indisponível. Tente novamente em instantes."
                    : "Não foi possível obter a análise inteligente.";
                const mensagem = (await lerErroApi(response, padrao)).mensagem;
                if (!signal?.aborted) setErro(mensagem);
                return;
            }
            const data = await response.json() as AnaliseAtendimentoResponse;
            if (signal?.aborted) return;
            const analise: AnaliseClinica = data.resposta;
            cacheRef.current.set(chave, analise);
            setResposta(analise);
        } catch {
            if (signal?.aborted) return;
            setErro("Não foi possível se conectar ao serviço de análise. Verifique sua conexão e tente novamente.");
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isShow) return;
        if (!possuiSbar) {
            setErro("Salve um registro SBAR para este paciente antes de usar a Análise Inteligente.");
            return;
        }
        if (!atendimento) return;
        const emCache = cacheRef.current.get(chaveCache);
        if (emCache) {
            setErro(null);
            setResposta(emCache);
            return;
        }
        const controle = new AbortController();
        getAIResponse(atendimento, chaveCache, controle.signal);
        return () => {
            controle.abort();
            setIsLoading(false);
        };
    }, [isShow, atendimento, possuiSbar, chaveCache, getAIResponse]);

    useEscape(isShow && !isLoading, () => setIsShow(false));

    const secoes = [
        { titulo: "Atenção", valor: resposta.atencao_imediata },
        { titulo: "Riscos", valor: resposta.riscos },
        { titulo: "Anomalias", valor: resposta.anomalias },
        { titulo: "Inconsistências", valor: resposta.inconsistencias },
        { titulo: "Dados Faltantes", valor: resposta.dados_faltantes },
        { titulo: "Recomendações", valor: resposta.recomendacoes },
        { titulo: "Evolução", valor: resposta.evolucao },
    ];

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen min-h-screen p-5 flex justify-center items-center z-50 transition-all duration-300 ease-out ${isShow ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget && !isLoading) {
                        setIsShow(false);
                    }
                }}>
                <Activity mode={isLoading ? "visible" : "hidden"} >
                    <img src={AIGif} alt="Loading" className={`transform transition-all duration-300 ease-out ${isShow && isLoading ? "scale-100 opacity-100" : "scale-90 opacity-0"}`} />
                </Activity>
                <Activity mode={!isLoading ? "visible" : "hidden"} >
                    <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-analise-inteligente"
                        className={`bg-white rounded-2xl shadow-lg py-7 flex flex-col items-center gap-2 outline-none
                                max-w-xl relative transform transition-all duration-300 ease-out ${isShow && !isLoading? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-4"}`}>
                        <button type="button" className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200"
                            aria-label="Fechar" onClick={() => setIsShow(false)}>
                            <img src={fechar} alt="Fechar" className="h-5" />
                        </button>
                        <div className="flex flex-col items-center gap-1 px-10 overflow-y-auto max-h-250
                            max-md:py-3
                            max-md:px-3">
                            <h1 id="titulo-analise-inteligente" className="flex flex-row gap-2 items-center color-4E4E4E text-xl w-full font-bold mb-3">
                                <p className="barra"></p>
                                <img src={estrelas} alt="Desenvolvedor"
                                    className="h-7" />
                                Análise Inteligente
                            </h1>
                            {erro && (
                                <div role="alert" className="w-full flex flex-col items-center gap-3 py-4 text-center">
                                    <p className="text-sm text-red-600">{erro}</p>
                                    {possuiSbar && (
                                        <button type="button"
                                            className="bg-138CBD text-white py-1 px-4 text-sm rounded-md cursor-pointer"
                                            onClick={() => getAIResponse(atendimento, chaveCache)}>
                                            Tentar novamente
                                        </button>
                                    )}
                                </div>
                            )}
                            {paraTexto(resposta.resumo) ? (<p className="w-full text-left text-sm color-4E4E4E">
                                <span className="font-bold">Resumo:</span> {paraTexto(resposta.resumo)}
                            </p>) : null}
                            {secoes.map(({ titulo, valor }) => {
                                const texto = paraTexto(valor);
                                return texto ? (
                                    <p key={titulo} className="w-full text-left text-sm color-4E4E4E">
                                        <span className="font-bold">{titulo}:</span> {texto}
                                    </p>
                                ) : null;
                            })}
                        </div>
                    </div>
                </Activity>

            </section >
        </>
    )
}

export default PopUpAI