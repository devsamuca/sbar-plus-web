import { create } from "zustand";
import type { AuthStoreType } from "./AuthStore";
import { CHAVE_TOKEN, registrarNaoAutorizado } from "../../api/client";
import { gravarStorage, lerStorage, removerStorage } from "../../shared/utils/storage";

const CHAVES_LEGADAS = ["admin_token", "admin_token_expiry", "user", "username"];
const CHAVE_USUARIO = "User";
const CHAVE_NOME = "UserName";
const CHAVE_EXPIRACAO = "SessaoExpiraEm";
const CHAVE_AURORA = "auroraAccess";

removerStorage(CHAVES_LEGADAS);

const sessaoValida = (): boolean => {
    const usuario = lerStorage(CHAVE_USUARIO);
    const token = lerStorage(CHAVE_TOKEN);
    const expiraEm = Date.parse(lerStorage(CHAVE_EXPIRACAO));
    if (!usuario || !token || Number.isNaN(expiraEm) || expiraEm <= Date.now()) {
        removerStorage([CHAVE_USUARIO, CHAVE_NOME, CHAVE_EXPIRACAO, CHAVE_TOKEN, CHAVE_AURORA]);
        return false;
    }
    return true;
};

const autenticado = sessaoValida();

export const useAuthStore = create<AuthStoreType>((set) => ({
    isAuthenticated: autenticado,
    user: autenticado ? lerStorage(CHAVE_USUARIO) : "",
    username: autenticado ? lerStorage(CHAVE_NOME) : "",
    auroraAccess: autenticado && lerStorage(CHAVE_AURORA) === "true",
    alteracoesNaoSalvas: false,

    login: ({ token, nome, usuario, expiraEm, acessoAurora }) => {
        const temAcessoAurora = acessoAurora === true;
        gravarStorage({
            [CHAVE_TOKEN]: token,
            [CHAVE_USUARIO]: usuario,
            [CHAVE_NOME]: nome,
            [CHAVE_EXPIRACAO]: expiraEm,
            [CHAVE_AURORA]: String(temAcessoAurora)
        });
        set(() => ({
            isAuthenticated: true,
            user: usuario,
            username: nome,
            auroraAccess: temAcessoAurora
        }))
    },

    logout: () => {
        removerStorage([CHAVE_USUARIO, CHAVE_NOME, CHAVE_EXPIRACAO, CHAVE_TOKEN, CHAVE_AURORA, ...CHAVES_LEGADAS]);
        set(() => ({
            isAuthenticated: false,
            user: "",
            username: "",
            auroraAccess: false,
            alteracoesNaoSalvas: false
        }));
    },

    setAlteracoesNaoSalvas: (valor) => set(() => ({ alteracoesNaoSalvas: valor }))
}));

registrarNaoAutorizado(() => {
    if (useAuthStore.getState().isAuthenticated) useAuthStore.getState().logout();
});
