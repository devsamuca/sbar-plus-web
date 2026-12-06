import { Link } from "react-router-dom"
import usePageConfig from "../shared/hooks/usePageConfig"
const seta = "/icons/seta.png";
const notFoundImg = "/images/Oops! 404 Error with a broken robot-amico.webp";
const NotFound = () => {
    usePageConfig('Não Encontrada', 'sinal-de-interrogacao.ico');
    return (
        <>
            <main className="flex flex-col items-center justify-center gap-4">
                <img src={notFoundImg} alt="Not Found" className="h-100" />
                <h1 className="text-2xl font-bold color-4E4E4E text-center">Página não encontrada ou indisponível!</h1>
                <Link to="/" className="bg-138CBD hover:scale-101 transition-transform duration-100 text-white py-2 px-6 flex items-center gap-2 text-sm">
                    <img src={seta} alt="Voltar" className="h-4" />
                    Voltar
                </Link>
            </main>
        </>
    )
}

export default NotFound