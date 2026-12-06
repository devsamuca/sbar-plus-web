import type { CorpoProblema, ErroApi, ErrosPorCampo } from "./types/erroApi";

export const lerErroApi = async (response: Response, padrao: string): Promise<ErroApi> => {
    const campos: ErrosPorCampo = {};
    let texto = "";
    try {
        texto = await response.text();
    } catch {
        return { mensagem: padrao, campos };
    }
    if (!texto) return { mensagem: padrao, campos };

    let corpo: unknown;
    try {
        corpo = JSON.parse(texto);
    } catch {
        return { mensagem: texto.length <= 300 ? texto : padrao, campos };
    }

    if (typeof corpo === "string") {
        return { mensagem: corpo || padrao, campos };
    }

    if (corpo && typeof corpo === "object") {
        const problema = corpo as CorpoProblema;
        if (problema.errors && typeof problema.errors === "object") {
            Object.entries(problema.errors).forEach(([campo, mensagens]) => {
                const lista = Array.isArray(mensagens) ? mensagens : [mensagens];
                if (lista.length > 0 && lista[0]) campos[campo] = String(lista[0]);
            });
        }
        const primeiroCampo = Object.values(campos)[0];
        const mensagem = primeiroCampo
            ?? problema.erro
            ?? problema.mensagem
            ?? problema.message
            ?? problema.Error
            ?? problema.error
            ?? problema.detail
            ?? problema.detalhe
            ?? problema.title;
        return { mensagem: mensagem || padrao, campos };
    }

    return { mensagem: padrao, campos };
};
