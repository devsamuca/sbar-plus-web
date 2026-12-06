export type ErrosPorCampo = Record<string, string>;

export type ErroApi = {
    mensagem: string;
    campos: ErrosPorCampo;
};

export type CorpoProblema = {
    title?: string;
    detail?: string;
    message?: string;
    mensagem?: string;
    Error?: string;
    erro?: string;
    detalhe?: string;
    error?: string;
    errors?: Record<string, string[] | string>;
};
