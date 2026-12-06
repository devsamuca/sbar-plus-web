import type { ErroApi } from "./erroApi";

export type FalhaApi = {
    ok: false;
    status: number;
    erro: ErroApi;
    naoAutorizado?: boolean;
    abortado?: boolean;
};

export type ResultadoApi<T> = { ok: true; data: T | null } | FalhaApi;

export type ResultadoArquivo = { ok: true } | FalhaApi;

export type ResultadoBlob = { ok: true; blob: Blob } | FalhaApi;
