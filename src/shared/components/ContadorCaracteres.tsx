const ContadorCaracteres = ({ atual, maximo, id }: { atual: number, maximo: number, id?: string }) => {
    const restante = maximo - atual;
    return (
        <span id={id} aria-live="polite"
            className={`text-xs self-end ${restante <= 0 ? "text-red-600 font-semibold" : restante <= maximo * 0.1 ? "color-FF5619" : "text-gray-500"}`}>
            {atual}/{maximo}
        </span>
    );
};

export default ContadorCaracteres;
