import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL } from "../../api/client";
import type { SaudeResponse, StatusSaude } from "../../api/types/saude";

export type SituacaoConexao = StatusSaude | "verificando" | "sem-conexao";

const INTERVALO_SAUDAVEL = 60_000;
const INTERVALO_FALHA = 15_000;
const TEMPO_LIMITE = 8_000;

const consultarSaude = async (): Promise<SituacaoConexao> => {
    if (!navigator.onLine) return "sem-conexao";
    try {
        const resposta = await fetch(`${API_URL}/publico/health`, { signal: AbortSignal.timeout(TEMPO_LIMITE), cache: "no-store" });
        try {
            const corpo = await resposta.json() as SaudeResponse;
            if (corpo.status === "saudavel" || corpo.status === "degradado" || corpo.status === "indisponivel") return corpo.status;
        } catch {
            return resposta.ok ? "saudavel" : "indisponivel";
        }
        return resposta.ok ? "saudavel" : "indisponivel";
    } catch {
        return "sem-conexao";
    }
};

const useSaudeApi = () => {
    const [situacao, setSituacao] = useState<SituacaoConexao>("verificando");
    const temporizador = useRef<number | undefined>(undefined);
    const emAndamento = useRef(false);
    const verificarRef = useRef<() => void>(() => undefined);

    const verificar = useCallback(async () => {
        if (emAndamento.current) return;
        emAndamento.current = true;
        window.clearTimeout(temporizador.current);
        const nova = await consultarSaude();
        emAndamento.current = false;
        setSituacao(nova);
        if (document.visibilityState === "visible") {
            temporizador.current = window.setTimeout(() => verificarRef.current(), nova === "saudavel" ? INTERVALO_SAUDAVEL : INTERVALO_FALHA);
        }
    }, []);

    useEffect(() => {
        verificarRef.current = verificar;
        temporizador.current = window.setTimeout(() => verificarRef.current(), 0);
        const aoMudarVisibilidade = () => {
            if (document.visibilityState === "visible") verificar();
            else window.clearTimeout(temporizador.current);
        };
        const aoFicarOffline = () => setSituacao("sem-conexao");
        window.addEventListener("online", verificar);
        window.addEventListener("offline", aoFicarOffline);
        document.addEventListener("visibilitychange", aoMudarVisibilidade);
        return () => {
            window.clearTimeout(temporizador.current);
            window.removeEventListener("online", verificar);
            window.removeEventListener("offline", aoFicarOffline);
            document.removeEventListener("visibilitychange", aoMudarVisibilidade);
        };
    }, [verificar]);

    return { situacao, verificar };
};

export default useSaudeApi;
