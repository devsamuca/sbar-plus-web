
export type PageTitleProps = { title: string, path: string };

const PageTitle = (props: PageTitleProps) => {
    return (
        <>
            <h1 className="flex flex-row gap-2 items-center mb-4 color-4E4E4E text-2xl font-bold p-3">
                <p className="barra"></p>
                <img src={`${props.path}`} alt={props.title} className="h-7" loading="lazy" />
                {props.title}
            </h1>
        </>
    )
}

export default PageTitle