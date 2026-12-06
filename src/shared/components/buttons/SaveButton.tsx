import type { ButtonProps } from "./ButtonProps"

const SaveButton = (props: ButtonProps) => {
    return (
        <>
            <button type="button"
                className="bg-15B46F text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed rounded-md"
                onClick={props.onClick}
                disabled={props.isdisabled}>
                {props.text ? props.text : "Salvar"}
            </button>
        </>
    )
}

export default SaveButton