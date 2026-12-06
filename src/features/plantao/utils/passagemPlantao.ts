import { API_URL, apiJson } from "../../../api/client";
import type { CreatePassagemPlantaoRequest, PassagemPlantao } from "../../../api/types/passagemPlantao";

export const LIMITE_OBSERVACAO_RECEBIMENTO = 500;

export const doPlantaoAtual = (passagem: PassagemPlantao, agora = Date.now()) =>
    new Date(passagem.inicioPlantao).getTime() <= agora && agora < new Date(passagem.fimPlantao).getTime();

export const agruparPorAtendimento = (passagens: PassagemPlantao[]) => {
    const mapa = new Map<number, PassagemPlantao[]>();
    passagens.forEach((p) => mapa.set(p.atendimento, [...(mapa.get(p.atendimento) ?? []), p]));
    return mapa;
};

export const buscarPassagensDaUnidade = (unidade: string, signal?: AbortSignal) =>
    apiJson<PassagemPlantao[]>(`${API_URL}/passagens-plantao/por-unidade/${unidade}`, { signal },
        "Erro ao buscar os recebimentos do plantão. Tente novamente.");

export const buscarPassagensDoAtendimento = (atendimento: number | string, signal?: AbortSignal) =>
    apiJson<PassagemPlantao[]>(`${API_URL}/passagens-plantao/por-atendimento/${atendimento}`, { signal },
        "Erro ao buscar os recebimentos do paciente. Tente novamente.");

export const confirmarRecebimento = (dados: CreatePassagemPlantaoRequest) =>
    apiJson<PassagemPlantao>(`${API_URL}/passagens-plantao`, { method: "POST", body: JSON.stringify(dados) },
        "Erro ao confirmar o recebimento. Tente novamente.");

export const desfazerRecebimento = (id: number) =>
    apiJson<null>(`${API_URL}/passagens-plantao/${id}`, { method: "DELETE" },
        "Erro ao desfazer o recebimento. Tente novamente.");
