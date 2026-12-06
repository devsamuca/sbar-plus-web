import type { CampoNumericoSinaisVitais, ErrosSinaisVitais, FaixaSinalVital, ValoresSinaisVitais } from "../types/sinaisVitais";

export const FAIXAS_SINAIS_VITAIS: Record<CampoNumericoSinaisVitais, FaixaSinalVital> = {
    vlTemperatura: { rotulo: "Temperatura", maximo: 45, unidade: "°C", inteiro: false },
    vlFreqCard: { rotulo: "Frequência cardíaca", maximo: 300, unidade: "bpm", inteiro: true },
    vlFreqRes: { rotulo: "Frequência respiratória", maximo: 100, unidade: "irpm", inteiro: true },
    vlSatO2: { rotulo: "Saturação de O2", maximo: 100, unidade: "%", inteiro: false },
    vlPaSistolica: { rotulo: "PA sistólica", maximo: 300, unidade: "mmHg", inteiro: true },
    vlPaDiastolica: { rotulo: "PA diastólica", maximo: 200, unidade: "mmHg", inteiro: true },
    vlPeso: { rotulo: "Peso", maximo: 300, unidade: "kg", inteiro: false },
    vlAltura: { rotulo: "Altura", maximo: 300, unidade: "cm", inteiro: true },
};

export const validarCampoSinalVital = (campo: CampoNumericoSinaisVitais, valor: number | undefined | null): string | undefined => {
    const { rotulo, maximo, unidade, inteiro } = FAIXAS_SINAIS_VITAIS[campo];
    if (valor === undefined || valor === null) return `${rotulo} é obrigatório.`;
    if (Number.isNaN(valor) || valor <= 0) return `${rotulo} deve ser maior que zero.`;
    if (inteiro && !Number.isInteger(valor)) return `${rotulo} deve ser um número inteiro.`;
    if (valor > maximo) return `${rotulo} deve ser no máximo ${maximo} ${unidade}.`;
    return undefined;
};

export const validarSinaisVitais = (valores: ValoresSinaisVitais): ErrosSinaisVitais => {
    const erros: ErrosSinaisVitais = {};

    (Object.keys(FAIXAS_SINAIS_VITAIS) as CampoNumericoSinaisVitais[]).forEach((campo) => {
        const erro = validarCampoSinalVital(campo, valores[campo]);
        if (erro) erros[campo] = erro;
    });

    const { vlPaSistolica, vlPaDiastolica } = valores;
    if (!erros.vlPaSistolica && !erros.vlPaDiastolica && vlPaSistolica && vlPaDiastolica && vlPaSistolica < vlPaDiastolica) {
        erros.vlPaSistolica = "PA sistólica não pode ser menor que a diastólica.";
    }

    return erros;
};
