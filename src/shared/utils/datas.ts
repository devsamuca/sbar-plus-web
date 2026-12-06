const LOCALE = "pt-BR";

const doisDigitos = (valor: number) => String(valor).padStart(2, "0");

export const dataIsoLocal = (data: Date = new Date()): string =>
    `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;

export const horaAtual = (data: Date = new Date()): string =>
    `${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`;

export const isDataIsoValida = (valor: string | null | undefined): valor is string => {
    if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
    const [ano, mes, dia] = valor.split("-").map(Number);
    const data = new Date(ano, mes - 1, dia);
    return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
};

export const isDataIsoFutura = (valor: string): boolean => valor > dataIsoLocal();

const paraDate = (valor: Date | string | number | null | undefined): Date | null => {
    if (valor === null || valor === undefined || valor === "") return null;
    const data = valor instanceof Date ? valor : new Date(valor);
    return Number.isNaN(data.getTime()) ? null : data;
};

export const formatarData = (valor: Date | string | number | null | undefined): string => {
    const data = paraDate(valor);
    return data ? data.toLocaleDateString(LOCALE) : "-";
};

export const formatarHora = (valor: Date | string | number | null | undefined): string => {
    const data = paraDate(valor);
    return data ? data.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }) : "-";
};

export const formatarDataHora = (valor: Date | string | number | null | undefined): string => {
    const data = paraDate(valor);
    return data ? `${formatarData(data)} ${formatarHora(data)}` : "-";
};

export const formatarDataCurtaHora = (valor: Date | string | number | null | undefined): string => {
    const data = paraDate(valor);
    if (!data) return "-";
    const hora = formatarHora(data);
    if (data.toDateString() === new Date().toDateString()) return hora;
    return `${data.toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" })} ${hora}`;
};

export const minutosDoHorario = (valor: Date | string | number | null | undefined): number | null => {
    const data = paraDate(valor);
    return data ? data.getHours() * 60 + data.getMinutes() : null;
};

export const formatarDuracao = (minutos: number | null): string => {
    if (minutos === null) return "-";
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    if (horas === 0) return `${resto}min`;
    return resto === 0 ? `${horas}h` : `${horas}h ${doisDigitos(resto)}min`;
};

export const somarMinutos = (valor: Date | string | number | null | undefined, minutos: number | null): Date | null => {
    const data = paraDate(valor);
    if (!data || minutos === null) return null;
    return new Date(data.getTime() + minutos * 60000);
};
