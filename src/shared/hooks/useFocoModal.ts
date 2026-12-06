import { useEffect, useRef } from "react";

const SELETOR_FOCAVEL = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const TENTATIVAS_FOCO = 10;

const useFocoModal = <T extends HTMLElement = HTMLDivElement>(aberto: boolean) => {
    const containerRef = useRef<T>(null);

    useEffect(() => {
        if (!aberto) return;
        const anterior = document.activeElement as HTMLElement | null;
        const container = containerRef.current;
        if (container) {
            const alvo = container.querySelector<HTMLElement>("[data-autofocus]")
                ?? container.querySelector<HTMLElement>(SELETOR_FOCAVEL)
                ?? container;
            let tentativas = 0;
            let quadro = 0;
            const focar = () => {
                alvo.focus();
                if (document.activeElement !== alvo && tentativas++ < TENTATIVAS_FOCO) quadro = requestAnimationFrame(focar);
            };
            quadro = requestAnimationFrame(focar);
            return () => {
                cancelAnimationFrame(quadro);
                if (anterior && document.contains(anterior)) anterior.focus();
            };
        }
        return () => {
            if (anterior && document.contains(anterior)) anterior.focus();
        };
    }, [aberto]);

    return containerRef;
};

export default useFocoModal;
