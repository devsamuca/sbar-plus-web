export type FaixaEscoreNews2 = {
    rotulo: string;
    classe: string;
};

export const faixaEscoreNews2 = (escore: number): FaixaEscoreNews2 => {
    if (escore >= 7) return { rotulo: "Risco alto", classe: "bg-danger" };
    if (escore >= 5) return { rotulo: "Risco médio", classe: "bg-warning" };
    return { rotulo: "Risco baixo", classe: "bg-ok" };
};
