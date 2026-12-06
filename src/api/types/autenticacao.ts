export type LoginRequest = {
    usuario: string;
    senha: string;
};

export type LoginResponse = {
    codigo: number;
    mensagem: string;
    token: string;
    nome: string;
    usuario: string;
    acessoAurora: boolean;
    expiraEm: string;
};
