import { useCallback, useEffect, useState } from "react";
import type { ChatMensagem, ChatMensagemRequest } from "../../api/types/chat";
import type { ChatMessage } from "./types/chatMessage";
import type { EstadoChatAurora } from "./types/estadoChatAurora";
import { API_URL, apiFetch, apiJson, notificarErro } from "../../api/client";
import { lerErroApi } from "../../api/erros";
import { formatarDataCurtaHora, formatarHora } from "../../shared/utils/datas";
import useToastfy from "../../shared/hooks/useToastfy";

const novaChave = () =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const useChatAurora = (atendimentoId: string, nomePaciente: string | undefined, aberto: boolean, carregarHistorico: boolean): EstadoChatAurora => {
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [isClearingChat, setIsClearingChat] = useState(false);
    const { toAstError, toAstSuccess } = useToastfy();

    const getChatGreeting = useCallback((): ChatMessage => ({
        id: novaChave(),
        sender: 'aurora',
        text: `Olá! Sou a Aurora, sua assistente virtual. Como posso ajudar com o paciente ${nomePaciente || 'este paciente'}?`,
        time: formatarHora(new Date())
    }), [nomePaciente]);

    useEffect(() => {
        if (aberto && chatMessages.length === 0) {
            setChatMessages([getChatGreeting()]);
        }
    }, [aberto, chatMessages.length, getChatGreeting]);

    const resetarChat = useCallback(() => {
        setChatMessages([]);
        setChatInput('');
    }, []);

    useEffect(() => {
        if (!atendimentoId || !carregarHistorico) return;
        const controle = new AbortController();
        const carregar = async () => {
            const resultado = await apiJson<ChatMensagem[]>(`${API_URL}/ia/chat/historico?atendimento=${atendimentoId}`,
                { signal: controle.signal }, "Erro ao carregar o histórico do chat.");
            if (controle.signal.aborted) return;
            if (!resultado.ok || !resultado.data || resultado.data.length === 0) return;

            setChatMessages(resultado.data.map(m => ({
                id: String(m.id),
                sender: m.remetente === "aurora" ? "aurora" : "user",
                text: m.mensagem,
                time: formatarDataCurtaHora(m.data)
            })));
        };
        carregar();
        return () => controle.abort();
    }, [atendimentoId, carregarHistorico]);

    const limparChat = async () => {
        if (isClearingChat || isChatLoading) return;
        setIsClearingChat(true);
        const resultado = await apiJson(`${API_URL}/ia/chat?atendimento=${atendimentoId}`, { method: 'DELETE' },
            "Erro ao limpar a conversa.");
        setIsClearingChat(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setChatMessages([getChatGreeting()]);
        toAstSuccess("Conversa limpa.");
    };

    const marcarErroMensagem = (idMensagem: string, erro: string) =>
        setChatMessages(prev => prev.map(m => m.id === idMensagem ? { ...m, erro } : m));

    const sendMessage = async (textoParaReenviar?: string, idParaReenviar?: string) => {
        if (isChatLoading) return;
        const messageText = (textoParaReenviar ?? chatInput).trim();
        if (!messageText) return;

        const idMensagem = idParaReenviar ?? novaChave();
        if (idParaReenviar) {
            setChatMessages(prev => prev.map(m => m.id === idParaReenviar ? { ...m, erro: undefined } : m));
        } else {
            setChatMessages(prev => [...prev, { id: idMensagem, sender: 'user', text: messageText, time: formatarHora(new Date()) }]);
            setChatInput('');
        }
        setIsChatLoading(true);

        try {
            const response = await apiFetch(`${API_URL}/ia/chat`, {
                method: 'POST',
                body: JSON.stringify({ atendimento: Number(atendimentoId), mensagem: messageText } satisfies ChatMensagemRequest)
            });
            if (response.status === 401) return;
            if (!response.ok) {
                const padrao = response.status >= 500
                    ? "A Aurora está indisponível no momento."
                    : "Não foi possível obter resposta da Aurora.";
                marcarErroMensagem(idMensagem, (await lerErroApi(response, padrao)).mensagem);
                return;
            }
            const replyText = await response.json() as string;
            setChatMessages(prev => [...prev, {
                id: novaChave(),
                sender: 'aurora',
                text: replyText,
                time: formatarHora(new Date())
            }]);
        } catch {
            marcarErroMensagem(idMensagem, "Sem conexão com a Aurora. Verifique sua rede.");
        } finally {
            setIsChatLoading(false);
        }
    };

    return {
        chatMessages,
        chatInput,
        setChatInput,
        isChatLoading,
        isClearingChat,
        sendMessage,
        limparChat,
        resetarChat
    };
};

export default useChatAurora;
