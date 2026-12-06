import type { CreateSinaisVitaisRequest } from "../../../api/types/sinaisVitais";

export type CampoNumericoSinaisVitais =
    | "vlTemperatura"
    | "vlFreqCard"
    | "vlFreqRes"
    | "vlSatO2"
    | "vlPaSistolica"
    | "vlPaDiastolica"
    | "vlPeso"
    | "vlAltura";

export type ErrosSinaisVitais = Partial<Record<CampoNumericoSinaisVitais, string>>;

export type ValoresSinaisVitais = Partial<Record<CampoNumericoSinaisVitais, number | null>>;

export type FaixaSinalVital = {
    rotulo: string;
    maximo: number;
    unidade: string;
    inteiro: boolean;
};

export type RascunhoSinaisVitais = Omit<CreateSinaisVitaisRequest, CampoNumericoSinaisVitais>
    & Record<CampoNumericoSinaisVitais, number | null>;
