
export type EmptyTableProps = {
    message: string;
    className?: string;
    titleClassName?: string;
}

const EmptyTable = (props: EmptyTableProps) => {
    return (
        <section className={`flex flex-col justify-center items-center py-8 px-6 w-full flex-1 ${props.className || ''}`}>
            <h1 className={`${props.titleClassName || "text-xl md:text-2xl"} font-bold color-4E4E4E text-center`}>
                {props.message}
            </h1>
        </section>
    )
}

export default EmptyTable
