export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:3300/api";
export const CHAVE_TOKEN = "AccessToken";
import { lerErroApi } from "./erros";
import type { FalhaApi, ResultadoApi, ResultadoArquivo, ResultadoBlob } from "./types/resultadoApi";
import { lerStorage } from "../shared/utils/storage";

const URL_LOGIN = `${API_URL}/autenticacao/login`;

let aoNaoAutorizado: (() => void) | null = null;
export const registrarNaoAutorizado = (callback: () => void) => {
    aoNaoAutorizado = callback;
};

const ehAbortado = (erro: unknown) =>
    erro instanceof DOMException && erro.name === "AbortError";

export const apiFetch = async (url: string, init: RequestInit = {}) => {
    const token = lerStorage(CHAVE_TOKEN);
    const headers = new Headers(init.headers);
    if (typeof init.body === "string" && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, { ...init, headers });

    if (response.status === 401 && url !== URL_LOGIN) {
        aoNaoAutorizado?.();
    }
    return response;
};

export const apiJson = async <T,>(url: string, init: RequestInit = {}, mensagemPadrao: string): Promise<ResultadoApi<T>> => {
    try {
        const response = await apiFetch(url, init);
        if (response.status === 401) {
            return { ok: false, status: 401, erro: { mensagem: mensagemPadrao, campos: {} }, naoAutorizado: true };
        }
        if (!response.ok) {
            return { ok: false, status: response.status, erro: await lerErroApi(response, mensagemPadrao) };
        }
        const texto = (await response.text()).trim();
        if (!texto || texto === "null") return { ok: true, data: null };
        return { ok: true, data: JSON.parse(texto) as T };
    } catch (erro) {
        return {
            ok: false,
            status: 0,
            erro: { mensagem: mensagemPadrao, campos: {} },
            abortado: ehAbortado(erro) || init.signal?.aborted === true
        };
    }
};

export const notificarErro = (falha: FalhaApi, notificar: (mensagem: string) => void) => {
    if (falha.abortado || falha.naoAutorizado) return;
    notificar(falha.erro.mensagem);
};

const buscarBlob = async (url: string, mensagemPadrao: string): Promise<ResultadoBlob> => {
    try {
        const response = await apiFetch(url, { method: "GET" });
        if (response.status === 401) {
            return { ok: false, status: 401, erro: { mensagem: mensagemPadrao, campos: {} }, naoAutorizado: true };
        }
        if (!response.ok) {
            return { ok: false, status: response.status, erro: await lerErroApi(response, mensagemPadrao) };
        }
        return { ok: true, blob: await response.blob() };
    } catch (erro) {
        return { ok: false, status: 0, erro: { mensagem: mensagemPadrao, campos: {} }, abortado: ehAbortado(erro) };
    }
};

const clicarDownload = (objectUrl: string, nomeArquivo: string) => {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
};

export const abrirPdf = async (url: string, mensagemPadrao = "Erro ao gerar relatório. Tente novamente.", nomeArquivo = "relatorio.pdf"): Promise<ResultadoArquivo> => {
    const janela = window.open("", "_blank");
    const resultado = await buscarBlob(url, mensagemPadrao);
    if (!resultado.ok) {
        janela?.close();
        return resultado;
    }
    const objectUrl = URL.createObjectURL(new Blob([resultado.blob], { type: "application/pdf" }));
    if (janela && !janela.closed) {
        janela.location.href = objectUrl;
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } else {
        clicarDownload(objectUrl, nomeArquivo);
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
    }
    return { ok: true };
};
