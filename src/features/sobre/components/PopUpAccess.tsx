import useEscape from "../../../shared/hooks/useEscape";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import type { PopUpProps } from "./PopUpProps";
const chaveDeCasa = "/icons/chave-de-casa.png";
const fechar = "/icons/fechar.png";

const PopUpAccess = ({ setVisibility, visible }: PopUpProps) => {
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
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-pop-up-access"
                    className="outline-none bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 w-full max-w-3xl relative" >
                    <button type="button" onClick={() => setVisibility(false)} className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200">
                        <img src={fechar} alt="Fechar" className="h-5" />
                    </button>
                    <h1 id="titulo-pop-up-access" className="flex flex-row gap-2 items-center mb-4 color-4E4E4E text-2xl w-full font-bold">
                        <p className="barra"></p><img src={chaveDeCasa} alt="Desenvolvedor"
                            className="h-10" />Acesso
                    </h1>
                    <hgroup className="flex flex-col gap-2">
                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            1 - O acesso à este sistema deverá ser feito com  as mesmas credenciais do sistema MV.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            2 -  Caso esquecça sua senha, você deverá entrar em contato com a T.I através dos ramais: 1545, 1540, 3880 ou 1806, para solicitar a redefinição da sua senha.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            3 - Sua nova senha deverá conter ao menos 8 digitos, incluindo letras e números.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            4 - Não informe sua senha para outros funcionarios, todas as ações realizadas serão de responsabilidade do funcionario vinculado ao usuario.
                        </p>

                    </hgroup>
                </div>

            </section>
        </>
    )
}

export default PopUpAccess