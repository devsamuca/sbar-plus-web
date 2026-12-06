import { useId, useState } from "react";
import { notificarErro } from "../../../api/client";
import type { PassagemPlantao } from "../../../api/types/passagemPlantao";
import { useAuthStore } from "../../../app/store/useAuthStore";
import ContadorCaracteres from "../../../shared/components/ContadorCaracteres";
import ModalConfirmacao from "../../../shared/components/ModalConfirmacao";
import useToastfy from "../../../shared/hooks/useToastfy";
import { formatarDataHora, formatarHora } from "../../../shared/utils/datas";
import { LIMITE_OBSERVACAO_RECEBIMENTO, confirmarRecebimento, desfazerRecebimento } from "../utils/passagemPlantao";

const verifica = "/icons/verifica.png";

export type RecebimentoPlantaoProps = {
    atendimento: number;
    nomePaciente: string | null | undefined;
    passagens: PassagemPlantao[];
    carregando?: boolean;
    compacto?: boolean;
    aoAlterar: () => void;
};

const nomeUsuario = (p: PassagemPlantao) => p.recebidoPor?.nome ?? p.recebidoPor?.id ?? "-";

const RecebimentoPlantao = ({ atendimento, nomePaciente, passagens, carregando = false, compacto = false, aoAlterar }: RecebimentoPlantaoProps) => {
    const usuario = useAuthStore((s) => s.user);
    const { toAstError, toAstSuccess, toAstInfo } = useToastfy();
    const idObservacao = useId();
    const [confirmando, setConfirmando] = useState(false);
    const [desfazendo, setDesfazendo] = useState<PassagemPlantao | null>(null);
    const [observacao, setObservacao] = useState("");
    const [enviando, setEnviando] = useState(false);

    const ordenadas = [...passagens].sort((a, b) => new Date(b.dataRecebimento).getTime() - new Date(a.dataRecebimento).getTime());
    const minha = ordenadas.find((p) => p.recebidoPor?.id === usuario) ?? null;
    const ultima = ordenadas[0] ?? null;
    const excedeu = observacao.trim().length > LIMITE_OBSERVACAO_RECEBIMENTO;

    const confirmar = async () => {
        if (excedeu) return;
        setEnviando(true);
        const resultado = await confirmarRecebimento({ atendimento, observacao: observacao.trim() || null });
        setEnviando(false);
        if (resultado.ok) {
            toAstSuccess("Recebimento confirmado.");
        } else if (resultado.status === 409) {
            toAstInfo("Você já confirmou o recebimento deste paciente neste plantão.");
        } else {
            notificarErro(resultado, toAstError);
            return;
        }
        setConfirmando(false);
        setObservacao("");
        aoAlterar();
    };

    const desfazer = async () => {
        if (!desfazendo) return;
        setEnviando(true);
        const resultado = await desfazerRecebimento(desfazendo.id);
        setEnviando(false);
        setDesfazendo(null);
        if (!resultado.ok) {
            if (resultado.status === 403) toAstError("Só é possível desfazer o próprio recebimento, no mesmo plantão.");
            else notificarErro(resultado, toAstError);
            aoAlterar();
            return;
        }
        toAstSuccess("Recebimento desfeito.");
        aoAlterar();
    };

    const classeBotao = "text-xs px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap transition duration-100 disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <div className={`flex ${compacto ? "flex-col items-end max-md:items-start" : "flex-row flex-wrap items-center"} gap-1.5 text-xs text-ink`}>
            {ultima ? (
                <span className="flex items-center gap-1" title={ultima.observacao ?? undefined}>
                    <img src={verifica} alt="" className="h-3.5" />
                    Recebido por <strong>{nomeUsuario(ultima)}</strong> às {formatarHora(ultima.dataRecebimento)}
                    {ordenadas.length > 1 && <span className="text-gray-500">(+{ordenadas.length - 1})</span>}
                </span>
            ) : (
                <span className="text-gray-500">{carregando ? "Verificando recebimento..." : "Não recebido neste plantão"}</span>
            )}
            {!compacto && ultima?.observacao && <span className="text-gray-500 italic">“{ultima.observacao}”</span>}
            {!carregando && (minha ? (
                <button type="button" className={`${classeBotao} border border-gray-300 bg-white hover:bg-gray-100`}
                    disabled={enviando} onClick={() => setDesfazendo(minha)}>
                    Desfazer recebimento
                </button>
            ) : (
                <button type="button" className={`${classeBotao} bg-15B46F text-white hover:opacity-90`}
                    disabled={enviando} onClick={() => setConfirmando(true)}>
                    Confirmar recebimento
                </button>
            ))}

            <ModalConfirmacao
                aberto={confirmando}
                titulo="Confirmar recebimento"
                texto={<>Confirma que recebeu <strong>{nomePaciente ?? `o atendimento ${atendimento}`}</strong> neste plantão? O último SBAR fica vinculado ao recebimento.</>}
                textoConfirmar="Confirmar"
                variante="sucesso"
                ocupado={enviando}
                textoOcupado="Confirmando..."
                aoCancelar={() => { setConfirmando(false); setObservacao(""); }}
                aoConfirmar={confirmar}>
                <div className="flex flex-col gap-1">
                    <label htmlFor={idObservacao} className="text-xs font-bold text-ink">Observação (opcional)</label>
                    <textarea id={idObservacao} value={observacao} rows={3} data-autofocus
                        onChange={(e) => setObservacao(e.target.value)}
                        aria-invalid={excedeu}
                        className="text-sm border border-BBBEC0 rounded-md p-2 resize-none text-ink" />
                    <ContadorCaracteres atual={observacao.trim().length} maximo={LIMITE_OBSERVACAO_RECEBIMENTO} />
                </div>
            </ModalConfirmacao>

            <ModalConfirmacao
                aberto={desfazendo !== null}
                titulo="Desfazer recebimento"
                texto={desfazendo && <>Desfazer o recebimento confirmado em {formatarDataHora(desfazendo.dataRecebimento)}?</>}
                textoConfirmar="Desfazer"
                variante="perigo"
                ocupado={enviando}
                textoOcupado="Desfazendo..."
                aoCancelar={() => setDesfazendo(null)}
                aoConfirmar={desfazer} />
        </div>
    );
};

export default RecebimentoPlantao;
