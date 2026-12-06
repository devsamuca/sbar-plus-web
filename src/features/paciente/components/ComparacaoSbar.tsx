import { useEffect, useState } from "react";
import { API_URL, apiJson } from "../../../api/client";
import type { Sbar, SbarResumo } from "../../../api/types/sbar";
import { formatarDataHora } from "../../../shared/utils/datas";
import { TOTAL_CAMPOS_COMPARADOS, compararSbar } from "../utils/comparacaoSbar";
import type { MudancaCampo, TipoMudanca } from "../utils/comparacaoSbar";

const LoadingGifBlue = "/gif/loading-blue.gif";

export type ComparacaoSbarProps = {
    anterior: SbarResumo;
    atual: SbarResumo;
    aoVoltar: () => void;
};

type Estado =
    | { situacao: "carregando" }
    | { situacao: "erro"; mensagem: string }
    | { situacao: "pronto"; mudancas: MudancaCampo[] };

const ROTULO_MUDANCA: Record<TipoMudanca, string> = {
    incluido: "Incluído",
    removido: "Removido",
    alterado: "Alterado",
};

const CLASSE_MUDANCA: Record<TipoMudanca, string> = {
    incluido: "bg-green-100 text-green-900 border-green-300",
    removido: "bg-red-100 text-red-900 border-red-300",
    alterado: "bg-E5F3FD text-ink border-138CBD",
};

const ComparacaoSbar = ({ anterior, atual, aoVoltar }: ComparacaoSbarProps) => {
    const [estado, setEstado] = useState<Estado>({ situacao: "carregando" });

    useEffect(() => {
        const controle = new AbortController();
        const carregar = async () => {
            const mensagem = "Não foi possível carregar os SBARs para comparação. Tente novamente.";
            const [a, b] = await Promise.all([
                apiJson<Sbar>(`${API_URL}/sbar/${anterior.id}`, { signal: controle.signal }, mensagem),
                apiJson<Sbar>(`${API_URL}/sbar/${atual.id}`, { signal: controle.signal }, mensagem),
            ]);
            if (controle.signal.aborted) return;
            if (!a.ok || !b.ok || !a.data || !b.data) {
                const falha = !a.ok ? a : !b.ok ? b : null;
                if (falha?.naoAutorizado) return;
                setEstado({ situacao: "erro", mensagem: falha?.status === 404 ? "Um dos registros não existe mais." : falha?.erro.mensagem ?? mensagem });
                return;
            }
            setEstado({ situacao: "pronto", mudancas: compararSbar(a.data, b.data) });
        };
        carregar();
        return () => controle.abort();
    }, [anterior.id, atual.id]);

    return (
        <div className="flex flex-col gap-4 w-full flex-1 min-h-0">
            <div className="flex flex-row flex-wrap gap-3 justify-between items-start">
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm text-ink">
                    <dt className="font-bold">Anterior:</dt>
                    <dd>{formatarDataHora(anterior.dataRegistro)} · {anterior.usuario.nome ?? anterior.usuario.id}</dd>
                    <dt className="font-bold">Atual:</dt>
                    <dd>{formatarDataHora(atual.dataRegistro)} · {atual.usuario.nome ?? atual.usuario.id}</dd>
                </dl>
                <button type="button" onClick={aoVoltar}
                    className="text-sm px-3 py-1 rounded-md border border-138CBD color-138CBD bg-white cursor-pointer hover:bg-E5F3FD">
                    Voltar ao histórico
                </button>
            </div>

            {estado.situacao === "carregando" && <img src={LoadingGifBlue} alt="Carregando comparação..." className="h-40 self-center" />}
            {estado.situacao === "erro" && <p role="alert" className="text-sm text-danger font-semibold">{estado.mensagem}</p>}

            {estado.situacao === "pronto" && (
                <>
                    <p role="status" className="text-sm text-ink">
                        {estado.mudancas.length === 0
                            ? "Nenhuma diferença entre os dois registros."
                            : <><strong>{estado.mudancas.length}</strong> campo(s) com diferença; {TOTAL_CAMPOS_COMPARADOS - estado.mudancas.length} sem alteração.</>}
                    </p>
                    {estado.mudancas.some((m) => m.tipo === "alterado") && (
                        <p className="text-xs text-gray-500 -mt-2">
                            Legenda: <del className="bg-red-100 text-red-900 px-0.5">texto removido</del>{" "}
                            <ins className="bg-green-100 text-green-900 px-0.5">texto incluído</ins>
                        </p>
                    )}
                    <ul className="flex flex-col gap-3 overflow-y-auto pr-1">
                        {estado.mudancas.map((m) => (
                            <li key={m.campo} className="border border-gray-200 rounded-xl p-3 flex flex-col gap-2">
                                <div className="flex flex-row justify-between items-center gap-2">
                                    <span className="text-sm font-bold text-ink">{m.rotulo}</span>
                                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${CLASSE_MUDANCA[m.tipo]}`}>{ROTULO_MUDANCA[m.tipo]}</span>
                                </div>
                                <p className="text-sm text-ink whitespace-pre-wrap break-words">
                                    {m.tipo === "incluido" && <ins className="bg-green-100 text-green-900 no-underline">{m.atual}</ins>}
                                    {m.tipo === "removido" && <del className="bg-red-100 text-red-900">{m.anterior}</del>}
                                    {m.tipo === "alterado" && m.trechos.map((t, i) =>
                                        t.tipo === "igual" ? <span key={i}>{t.texto}</span>
                                            : t.tipo === "incluido" ? <ins key={i} className="bg-green-100 text-green-900">{t.texto}</ins>
                                                : <del key={i} className="bg-red-100 text-red-900">{t.texto}</del>)}
                                </p>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
};

export default ComparacaoSbar;
