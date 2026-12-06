
export type PopUpLoadingProps = {
    isVisible: boolean;
    setIsVisible: (visible: boolean) => void;
}
const registro = "/gif/registro.gif";

const PopUpLoading = (props: PopUpLoadingProps) => {
    return (
        <>
            <section role="status" aria-live="polite" aria-busy={props.isVisible} aria-hidden={!props.isVisible}
                className={`bg-black/50 fixed top-0 left-0 w-screen h-screen flex justify-center items-center z-50 transition-opacity ${props.isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                <img src={registro} alt="Loading" className="h-30" />
            </section>
        </>
    )   
}

export default PopUpLoading