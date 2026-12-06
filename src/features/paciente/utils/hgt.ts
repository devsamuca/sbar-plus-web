import type { ErrosHgt, FormularioHgt, RascunhoColetaHgt } from "../types/hgt";
import { dataIsoLocal, horaAtual, isDataIsoValida } from "../../../shared/utils/datas";

export const HGT_MAXIMO = 600;

export const formularioHgtVazio = (): FormularioHgt => ({ hgt: undefined, data: dataIsoLocal(), hora: horaAtual() });

const isHoraValida = (valor: string | null | undefined): valor is string =>
    !!valor && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);

export const validarValorHgt = (valor: number | undefined | null): string | undefined => {
    if (valor === undefined || valor === null) return "HGT é obrigatório.";
    if (Number.isNaN(valor) || valor <= 0) return "HGT deve ser maior que zero.";
    if (valor > HGT_MAXIMO) return `HGT deve ser no máximo ${HGT_MAXIMO} mg/dL.`;
    return undefined;
};

export const validarHgt = (formulario: FormularioHgt): ErrosHgt => {
    const erros: ErrosHgt = {};

    const erroValor = validarValorHgt(formulario.hgt);
    if (erroValor) erros.hgt = erroValor;

    if (!isDataIsoValida(formulario.data)) erros.dtColeta = "Data da coleta é obrigatória.";
    if (!isHoraValida(formulario.hora)) erros.horaHgt = "Hora da coleta é obrigatória.";

    if (!erros.dtColeta && !erros.horaHgt) {
        const coleta = new Date(`${formulario.data}T${formulario.hora}:00`);
        if (coleta.getTime() > Date.now()) erros.horaHgt = "A coleta não pode estar no futuro.";
    }

    return erros;
};

export const montarPayloadHgt = (formulario: FormularioHgt, atendimento: number, setor: string | null | undefined): RascunhoColetaHgt => ({
    atendimento,
    dsSetor: setor ? setor.slice(0, 100) : null,
    dtColeta: `${formulario.data}T${formulario.hora}:00`,
    horaHgt: formulario.hora,
    hgt: formulario.hgt ?? null,
    timeInput: formulario.hora,
});

export const assinaturaHgt = (formulario: FormularioHgt) => JSON.stringify({ hgt: formulario.hgt ?? null });
