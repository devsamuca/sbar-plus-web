import type { Leito } from "./leito";

export type Unidade = {
    id: number;
    descricao: string;
    status: string;
    leitos: Leito[];
};

export type UnidadeSemLeitos = {
    id: number | null;
    descricao: string | null;
    status: string | null;
};

export type UnidadeResumo = {
    id: number;
    descricao: string;
    status: string;
    totalLeitos: number;
    leitosOcupados: number;
    leitosVagos: number;
    leitosAtivos: number;
    leitosIndisponiveis: number;
    leitosInativos: number;
    pacientesInternados: number;
};
