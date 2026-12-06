export type ChatMensagem = {
    id: number;
    remetente: string;
    mensagem: string;
    data: string;
};

export type ChatMensagemRequest = {
    atendimento: number;
    mensagem: string;
};
