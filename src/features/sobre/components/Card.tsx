
export type CardProps = {
    text: string,
    title: string,
    imagePath: string,
    setVisibility: (visible: boolean) => void
}

const Card = (props: CardProps) => {

    return (
        <>
            <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center gap-2 max-w-70 cursor-pointer hover:transition-transform hover:scale-103"
                onClick={() => { props.setVisibility(true) }}>
                <img src={props.imagePath} alt={props.title} className="h-50" loading="lazy" />
                <hgroup className="flex flex-col items-center gap-2 w-full">
                    <h2 className="color-4E4E4E text-lg text-left w-full max-md:text-base">{props.title}</h2>
                    <p className="color-4E4E4E text-sm max-md:text-sm">{props.text}</p>
                </hgroup>
            </div>
        </>
    )
}

export default Card