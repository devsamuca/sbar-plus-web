import { useEffect, useRef } from "react";

const useEscape = (ativo: boolean, aoFechar: () => void) => {
    const aoFecharRef = useRef(aoFechar);

    useEffect(() => {
        aoFecharRef.current = aoFechar;
    }, [aoFechar]);

    useEffect(() => {
        if (!ativo) return;
        const tratarTecla = (evento: KeyboardEvent) => {
            if (evento.key === "Escape") {
                evento.stopPropagation();
                aoFecharRef.current();
            }
        };
        window.addEventListener("keydown", tratarTecla);
        return () => window.removeEventListener("keydown", tratarTecla);
    }, [ativo]);
};

export default useEscape;
