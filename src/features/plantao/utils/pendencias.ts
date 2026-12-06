import type { Atendimento } from "../../../api/types/atendimento";
import type { ColetaHgt } from "../../../api/types/coletaHgt";
import type { SinaisVitais } from "../../../api/types/sinaisVitais";
import { formatarDataHora } from "../../../shared/utils/datas";

export const LIMITE_HORAS_SINAIS_VITAIS = 6;
export const HGT_MINIMO = 70;
export const HGT_MAXIMO = 180;
export const NEWS2_ATENCAO = 5;
export const NEWS2_CRITICO = 7;

export type TipoPendencia = "sbar" | "recebimento" | "news2" | "sinaisVitais" | "hgt" | "verificacao";

export type GravidadePendencia = "critica" | "atencao";

export type Pendencia = {
    tipo: TipoPendencia;
    gravidade: GravidadePendencia;
    texto: string;
};

export type DadosClinicos = {
    ultimoSinaisVitais: SinaisVitais | null;
    ultimaColetaHgt: ColetaHgt | null;
    falhou: boolean;
};

export type PacientePlantao = {
    atendimento: Atendimento;
    dados: DadosClinicos | null;
    pendencias: Pendencia[];
};

export const ROTULOS_TIPO: Record<TipoPendencia, string> = {
    sbar: "Sem SBAR no plantão",
    recebimento: "Não recebidos no plantão",
    news2: `NEWS2 ≥ ${NEWS2_ATENCAO}`,
    sinaisVitais: `Sinais vitais há mais de ${LIMITE_HORAS_SINAIS_VITAIS} h`,
    hgt: `HGT < ${HGT_MINIMO} ou > ${HGT_MAXIMO}`,
    verificacao: "Não verificados",
};

const horasDesde = (data: string, agora: number) => (agora - new Date(data).getTime()) / 3_600_000;

const formatarHoras = (horas: number) =>
    horas < 24 ? `${Math.floor(horas)} h` : `${Math.floor(horas / 24)} dia(s)`;

export const calcularPendencias = (atendimento: Atendimento, dados: DadosClinicos | null, agora = Date.now()): Pendencia[] => {
    const pendencias: Pendencia[] = [];

    if (atendimento.plantao === false) {
        pendencias.push({ tipo: "sbar", gravidade: "atencao", texto: "Sem SBAR no plantão atual" });
    }

    if (atendimento.recebidoNoPlantao === false) {
        pendencias.push({ tipo: "recebimento", gravidade: "atencao", texto: "Não recebido neste plantão" });
    }

    if (atendimento.escore !== null && atendimento.escore >= NEWS2_CRITICO) {
        pendencias.push({ tipo: "news2", gravidade: "critica", texto: `NEWS2 ${atendimento.escore} · risco alto` });
    } else if (atendimento.escore !== null && atendimento.escore >= NEWS2_ATENCAO) {
        pendencias.push({ tipo: "news2", gravidade: "atencao", texto: `NEWS2 ${atendimento.escore} · risco médio` });
    }

    if (!dados) return pendencias;

    if (dados.falhou) {
        pendencias.push({ tipo: "verificacao", gravidade: "atencao", texto: "Não foi possível verificar sinais vitais e HGT" });
        return pendencias;
    }

    const sv = dados.ultimoSinaisVitais;
    if (!sv) {
        pendencias.push({ tipo: "sinaisVitais", gravidade: "atencao", texto: "Nenhum registro de sinais vitais" });
    } else {
        const horas = horasDesde(sv.dtRegistro, agora);
        if (horas > LIMITE_HORAS_SINAIS_VITAIS) {
            pendencias.push({ tipo: "sinaisVitais", gravidade: "atencao", texto: `Sinais vitais há ${formatarHoras(horas)}` });
        }
    }

    const hgt = dados.ultimaColetaHgt;
    if (hgt?.hgt != null) {
        const quando = formatarDataHora(hgt.dtColeta);
        if (hgt.hgt < HGT_MINIMO) {
            pendencias.push({ tipo: "hgt", gravidade: "critica", texto: `Hipoglicemia: HGT ${hgt.hgt} mg/dL (${quando})` });
        } else if (hgt.hgt > HGT_MAXIMO) {
            pendencias.push({ tipo: "hgt", gravidade: "atencao", texto: `Hiperglicemia: HGT ${hgt.hgt} mg/dL (${quando})` });
        }
    }

    return pendencias;
};

export const compararPorPrioridade = (a: PacientePlantao, b: PacientePlantao) => {
    const peso = (p: PacientePlantao) =>
        p.pendencias.reduce((total, pendencia) => total + (pendencia.gravidade === "critica" ? 100 : 1), 0);
    return peso(b) - peso(a)
        || (b.atendimento.escore ?? -1) - (a.atendimento.escore ?? -1)
        || (a.atendimento.leito?.descricao ?? "").localeCompare(b.atendimento.leito?.descricao ?? "", "pt-BR", { numeric: true });
};

export const executarComLimite = async <T, R>(itens: T[], limite: number, tarefa: (item: T) => Promise<R>, signal?: AbortSignal): Promise<R[]> => {
    const resultados: R[] = new Array(itens.length);
    let proximo = 0;
    const trabalhador = async () => {
        while (proximo < itens.length && !signal?.aborted) {
            const indice = proximo++;
            resultados[indice] = await tarefa(itens[indice]);
        }
    };
    await Promise.all(Array.from({ length: Math.min(limite, itens.length) }, trabalhador));
    return resultados;
};
