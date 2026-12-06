import type { LoginResponse } from "../../api/types/autenticacao";

export type AuthStoreType = {
    isAuthenticated: boolean;
    user: string;
    username: string;
    auroraAccess: boolean;
    alteracoesNaoSalvas: boolean;
    login: (dados: LoginResponse) => void;
    logout: () => void;
    setAlteracoesNaoSalvas: (valor: boolean) => void;
};
