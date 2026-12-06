import { useId } from "react";
import useEscape from "../hooks/useEscape";
import useFocoModal from "../hooks/useFocoModal";
import type { ReactNode } from "react";

export type ModalConfirmacaoProps = {
    aberto: boolean;
    titulo: string;
    texto?: ReactNode;
    textoConfirmar: string;
    textoCancelar?: string;
    variante?: "perigo" | "sucesso" | "primario";
    focoInicial?: "cancelar" | "confirmar";
    ocupado?: boolean;
    textoOcupado?: string;
    aoConfirmar: () => void;
    aoCancelar: () => void;
    children?: ReactNode;
};

const CLASSES_VARIANTE = {
    perigo: "bg-red-500 hover:bg-red-600",
    sucesso: "bg-15B46F hover:opacity-90",
    primario: "bg-138CBD hover:opacity-90",
};

const ModalConfirmacao = ({
    aberto, titulo, texto, textoConfirmar, textoCancelar = "Cancelar", variante = "primario",
    focoInicial = "cancelar", ocupado = false, textoOcupado, aoConfirmar, aoCancelar, children
}: ModalConfirmacaoProps) => {
    const idTitulo = useId();
    const containerRef = useFocoModal<HTMLDivElement>(aberto);
    const cancelar = () => { if (!ocupado) aoCancelar(); };
    useEscape(aberto && !ocupado, aoCancelar);

    return (
        <section className={`bg-black/50 fixed top-0 left-0 w-screen h-screen p-5 flex justify-center items-center z-60 transition-all duration-300 ease-out ${aberto ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
            onClick={(e) => { if (e.target === e.currentTarget) cancelar(); }}>
            <div ref={containerRef} tabIndex={-1}
                role="dialog" aria-modal="true" aria-labelledby={idTitulo}
                className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col gap-4 w-80 max-w-[90vw] outline-none transform transition-all duration-300 ease-out ${aberto ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-4"}`}>
                <h2 id={idTitulo} className="text-sm font-bold color-4E4E4E">{titulo}</h2>
                {texto && <div className="text-sm color-4E4E4E">{texto}</div>}
                {children}
                <div className="flex gap-3 justify-end">
                    <button type="button" data-autofocus={focoInicial === "cancelar" ? true : undefined}
                        disabled={ocupado}
                        onClick={cancelar}
                        className="text-sm px-4 py-1 border border-gray-300 rounded-md hover:bg-gray-100 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed">
                        {textoCancelar}
                    </button>
                    <button type="button" data-autofocus={focoInicial === "confirmar" ? true : undefined}
                        disabled={ocupado}
                        onClick={aoConfirmar}
                        className={`text-sm px-4 py-1 text-white rounded-md cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed ${CLASSES_VARIANTE[variante]}`}>
                        {ocupado && textoOcupado ? textoOcupado : textoConfirmar}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default ModalConfirmacao;
