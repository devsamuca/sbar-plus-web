import { isRouteErrorResponse, useRouteError } from "react-router-dom";

const ErroRota = () => {
    const erro = useRouteError();
    console.error(erro);
    const detalhe = isRouteErrorResponse(erro) ? `${erro.status} ${erro.statusText}` : null;

    return (
        <main className="w-full min-h-screen flex flex-col justify-center items-center px-6 py-16 gap-4">
            <div role="alert" className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center gap-3 max-w-md text-center">
                <h1 className="text-lg font-bold color-4E4E4E">Algo deu errado nesta tela</h1>
                <p className="text-sm color-4E4E4E">
                    Os dados já salvos não foram afetados. Tente novamente ou recarregue a página.
                </p>
                {detalhe && <p className="text-xs color-A7A7A7">{detalhe}</p>}
                <div className="flex gap-2">
                    <a href="/"
                        className="bg-138CBD text-white py-1 px-4 text-sm rounded-md cursor-pointer">
                        Ir para o início
                    </a>
                    <button type="button"
                        className="border border-gray-300 py-1 px-4 text-sm rounded-md cursor-pointer"
                        onClick={() => window.location.reload()}>
                        Recarregar
                    </button>
                </div>
            </div>
        </main>
    );
};

export default ErroRota;
