import { useEffect } from "react";

export type FaviconKey =
    | "casa-blue.ico"
    | "logo-symbol-blue.ico"
    | "paciente-blue.ico"
    | "sinal-de-interrogacao.ico"
    | "sobre-blue.ico";

const casaBlue = "/icons/favicon/casa-blue.ico";
const logoSymbol = "/icons/favicon/logo-symbol-blue.ico";
const paciente = "/icons/favicon/paciente-blue.ico";
const interrogacao = "/icons/favicon/sinal-de-interrogacao.ico";
const sobre = "/icons/favicon/sobre-blue.ico";

export const faviconMap: Record<FaviconKey, string> = {
    "casa-blue.ico": casaBlue,
    "logo-symbol-blue.ico": logoSymbol,
    "paciente-blue.ico": paciente,
    "sinal-de-interrogacao.ico": interrogacao,
    "sobre-blue.ico": sobre,
};

const usePageConfig = (title: string, faviconKey?: FaviconKey) => {
    useEffect(() => {
        document.title = title;

        const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;

        if (link && faviconKey) {
            link.href = faviconMap[faviconKey];
        }
    }, [title, faviconKey]);

    return {
        title,
        faviconKey,
    };
};

export default usePageConfig;