import type { ButtonProps } from "./ButtonProps"
const atualizar = "/icons/atualizar.png";

const RefreshButton = (props: ButtonProps) => {
    return (
        <>
            <button type="button" className="bg-15B46F text-white text-sm py-1.5 px-3 cursor-pointer
                                transition-all flex flex-row gap-2 items-center disabled:cursor-not-allowed disabled:opacity-50 max-md:py-1 max-md:px-2 duration-100 ease-in-out hover:scale-102 rounded-md"
                disabled={props.isdisabled} onClick={props.onClick}>
                Atualizar
                <img src={atualizar} alt=""
                    className='h-4 max-md:h-3' loading="lazy" />
            </button>
        </>
    )
}

export default RefreshButton