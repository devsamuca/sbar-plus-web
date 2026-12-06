import useEscape from "../../../shared/hooks/useEscape";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import type { PopUpProps } from "./PopUpProps";
const fechar = "/icons/fechar.png";
const seguranca = "/icons/seguranca.png";
const PopUpSeguranca = ({ setVisibility, visible }: PopUpProps) => {
    useEscape(visible, () => setVisibility(false));
    const containerRef = useFocoModal<HTMLDivElement>(visible);

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen h-dvh p-5 flex justify-center items-center z-50 transition-opacity max-md:p-3 ${visible ? 'block' : 'hidden'}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        setVisibility(false);
                    }
                }}>
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-pop-up-seguranca"
                    className="outline-none bg-white rounded-2xl shadow-lg p-6 flex flex-col items-start gap-2 w-full max-w-3xl max-h-full overflow-y-auto relative max-md:p-4" >
                    <button type="button" onClick={() => setVisibility(false)} className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200">
                        <img src={fechar} alt="Fechar" className="h-5" />
                    </button>
                    <h1 id="titulo-pop-up-seguranca" className="flex flex-row gap-2 items-center mb-4 pr-8 color-4E4E4E text-2xl w-full font-bold max-md:text-xl max-md:mb-2">
                        <p className="barra"></p><img src={seguranca} alt=""
                            className="h-10 max-md:h-8" />Segurança
                    </h1>
                    <hgroup className="flex flex-col gap-2 w-full">
                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            1 - Bloqueio automático da conta após múltiplas tentativas inválidas.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            2 - Registro de acessos, alterações e exclusões de dados.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            3 - Retenção de logs conforme normas legais.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            4 - Adequação à Lei Geral de Proteção de Dados (LGPD).
                        </p>

                    </hgroup>
                </div>

            </section>
        </>
    )
}

export default PopUpSeguranca