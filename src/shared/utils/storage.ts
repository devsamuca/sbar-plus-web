export const lerStorage = (chave: string): string => {
    try {
        return localStorage.getItem(chave) ?? "";
    } catch {
        return "";
    }
};

export const gravarStorage = (valores: Record<string, string>) => {
    try {
        Object.entries(valores).forEach(([chave, valor]) => localStorage.setItem(chave, valor));
    } catch {
        return;
    }
};

export const removerStorage = (chaves: string[]) => {
    try {
        chaves.forEach((chave) => localStorage.removeItem(chave));
    } catch {
        return;
    }
};
