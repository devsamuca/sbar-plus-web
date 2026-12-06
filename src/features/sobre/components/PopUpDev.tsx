import useEscape from "../../../shared/hooks/useEscape";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import type { PopUpProps } from "./PopUpProps";
const fechar = "/icons/fechar.png";
const desenvolvedor = "/icons/desenvolvedor.png";

const PopUpDev = ({ setVisibility, visible }: PopUpProps) => {
    useEscape(visible, () => setVisibility(false));
    const containerRef = useFocoModal<HTMLDivElement>(visible);

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen h-screen p-5 flex justify-center items-center z-50 transition-opacity ${visible ? 'block' : 'hidden'}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        setVisibility(false);
                    }
                }}>
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-pop-up-dev"
                    className="outline-none bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 w-full max-w-3xl relative" >
                    <button type="button" onClick={() => setVisibility(false)} className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200">
                        <img src={fechar} alt="Fechar" className="h-5" />
                    </button>
                    <h1 id="titulo-pop-up-dev" className="flex flex-row gap-2 items-center mb-4 color-4E4E4E text-2xl w-full font-bold">
                        <p className="barra"></p><img src={desenvolvedor} alt="Desenvolvedor"
                            className="h-10" />Desenvolvedor
                    </h1>
                    <hgroup className="flex flex-col gap-2">
                        <p className="text-sm color-4E4E4E max-md:text-sm">Samuel Luiz Silva Souza.</p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">Desenvolvedor Pleno.</p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">Graduando em Engenharia de Software pela Unifil.</p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">Sistema desenvolvido como projeto de estágio no ano de 2026.</p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            Atuou no desenvolvimento, modelagem e implementação do sistema hospitalar interno, aplicando boas práticas de engenharia de software e segurança da informação, com foco na proteção de dados sensíveis e conformidade com a Lei Geral de Proteção de Dados (LGPD).
                        </p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">Email: samuel.souza@iscal.com.br</p>
                        <p className="text-sm color-4E4E4E max-md:text-sm">Telefone: (43) 3373-1785.</p>
                    </hgroup>
                </div>

            </section>
        </>
    )
}

export default PopUpDev