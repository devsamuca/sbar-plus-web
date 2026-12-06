import type { Sbar } from "../../../api/types/sbar";
import type { SinaisVitais } from "../../../api/types/sinaisVitais";

const PREFIXO = "Rascunho:";
const VALIDADE_MS = 24 * 60 * 60 * 1000;

export type Rascunho = {
    salvoEm: string;
    sbar?: Sbar;
    sinaisVitais?: SinaisVitais;
};

const chave = (usuario: string, atendimento: string) => `${PREFIXO}${usuario}:${atendimento}`;

const expirado = (rascunho: Rascunho) => Date.now() - new Date(rascunho.salvoEm).getTime() > VALIDADE_MS;

const chavesDeRascunho = (): string[] => {
    try {
        return Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO));
    } catch {
        return [];
    }
};

const interpretar = (texto: string | null): Rascunho | null => {
    if (!texto) return null;
    try {
        const rascunho = JSON.parse(texto) as Rascunho;
        return typeof rascunho?.salvoEm === "string" ? rascunho : null;
    } catch {
        return null;
    }
};

export const lerRascunho = (usuario: string, atendimento: string): Rascunho | null => {
    try {
        const rascunho = interpretar(localStorage.getItem(chave(usuario, atendimento)));
        if (rascunho && expirado(rascunho)) {
            localStorage.removeItem(chave(usuario, atendimento));
            return null;
        }
        return rascunho;
    } catch {
        return null;
    }
};

export const salvarRascunho = (usuario: string, atendimento: string, dados: Omit<Rascunho, "salvoEm">) => {
    try {
        localStorage.setItem(chave(usuario, atendimento), JSON.stringify({ ...dados, salvoEm: new Date().toISOString() }));
    } catch {
        return;
    }
};

export const removerRascunho = (usuario: string, atendimento: string) => {
    try {
        localStorage.removeItem(chave(usuario, atendimento));
    } catch {
        return;
    }
};

export const removerRascunhosDoUsuario = (usuario: string) => {
    chavesDeRascunho().filter((k) => k.startsWith(`${PREFIXO}${usuario}:`)).forEach((k) => localStorage.removeItem(k));
};

export const removerRascunhosExpirados = () => {
    chavesDeRascunho().forEach((k) => {
        const rascunho = interpretar(localStorage.getItem(k));
        if (!rascunho || expirado(rascunho)) localStorage.removeItem(k);
    });
};
