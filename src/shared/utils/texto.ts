export const normalizarBusca = (valor: string | null | undefined): string =>
    (valor ?? "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .trim()
        .replace(/\s+/g, " ")
        .toUpperCase();

export const comecaCom = (texto: string | null | undefined, termo: string): boolean => {
    const termoNormalizado = normalizarBusca(termo);
    if (termoNormalizado === "") return true;
    return normalizarBusca(texto).startsWith(termoNormalizado);
};

export const contem = (texto: string | null | undefined, termo: string): boolean => {
    const termoNormalizado = normalizarBusca(termo);
    if (termoNormalizado === "") return true;
    return normalizarBusca(texto).includes(termoNormalizado);
};
