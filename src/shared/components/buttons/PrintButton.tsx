import type { ButtonProps } from "./ButtonProps"
const impressoraComPapel = "/icons/impressora-com-papel.png";
import { Activity } from "react";
const loadingGif = "/gif/loading.gif";

const PrintButton = (props: ButtonProps) => {
    return (
        <>
            <button type="button" className="bg-138CBD text-white text-sm py-1.5 px-3 cursor-pointer flex flex-row gap-2 items-center disabled:cursor-not-allowed disabled:opacity-50 transition duration-100 ease-in-out hover:scale-102 rounded-md"
                disabled={props.isdisabled || props.isLoading} title={props.title} onClick={props.onClick}>
                <Activity mode={props.isLoading ? 'hidden' : 'visible'}>
                    {props.text ?? "Imprimir"}
                    <img src={impressoraComPapel} alt=""
                        className='h-4 max-md:h-3' loading="lazy" />
                </Activity>
                <Activity mode={props.isLoading ? 'visible' : 'hidden'}>
                    <img src={loadingGif} alt="Carregando..." className="h-4" />
                </Activity>

            </button>
        </>
    )
}

export default PrintButton