import type { ChatMessage } from "./chatMessage";

export type EstadoChatAurora = {
    chatMessages: ChatMessage[];
    chatInput: string;
    setChatInput: (valor: string) => void;
    isChatLoading: boolean;
    isClearingChat: boolean;
    sendMessage: (textoParaReenviar?: string, idParaReenviar?: string) => Promise<void>;
    limparChat: () => Promise<void>;
    resetarChat: () => void;
};
