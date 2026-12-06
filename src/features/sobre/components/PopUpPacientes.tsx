import useEscape from "../../../shared/hooks/useEscape";
import useFocoModal from "../../../shared/hooks/useFocoModal";
import type { PopUpProps } from "./PopUpProps";
const fechar = "/icons/fechar.png";
const paciente = "/icons/paciente-blue.png";

const PopUpPacientes = ({ setVisibility, visible }: PopUpProps) => {
    useEscape(visible, () => setVisibility(false));
    const containerRef = useFocoModal<HTMLDivElement>(visible);

    return (
        <>
            <section className={`bg-black/50 fixed top-0 left-0 w-screen h-screen p-5 flex justify-center items-center z-50 transition-opacity ${visible ? 'block' : 'hidden'}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        setVisibility(false);
                    }
                }} >
                <div ref={containerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titulo-pop-up-pacientes"
                    className="outline-none bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 w-full max-w-3xl relative" >
                    <button type="button" onClick={() => setVisibility(false)} className="absolute top-3 right-3 hover:cursor-pointer p-0.5  rounded-md hover:bg-gray-200">
                        <img src={fechar} alt="Fechar" className="h-5" />
                    </button>
                    <h1 id="titulo-pop-up-pacientes" className="flex flex-row gap-2 items-center mb-4 color-4E4E4E text-2xl w-full font-bold">
                        <p className="barra"></p><img src={paciente} alt="Desenvolvedor"
                            className="h-10" />Pacientes
                    </h1>
                    <hgroup className="flex flex-col gap-2">
                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            1 - É possivel visualizar todos os pacientes internados filtrando por Unidade/UTI.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            2 - É possivel visualizar  todos os pacientes com alta hospitalar.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            3 - Os status possiveis para os pacientes são: internado e alta médica.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            4 - Na coluna plantão, o status é atualizado caso as informações referente aquele paciente tenham cido preenchidas no plantão atual.
                        </p>

                        <p className="text-sm color-4E4E4E max-md:text-sm">
                            5 - Na coluna plantão, o status é atualizado caso as informações referente aquele paciente tenham cido preenchidas no plantão atual.
                        </p>

                    </hgroup>
                </div>

            </section>
        </>
    )
}

export default PopUpPacientes