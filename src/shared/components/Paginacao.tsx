
export type PaginacaoProps = {
    pagina: number;
    podeAvancar: boolean;
    aoMudarPagina: (pagina: number) => void;
    desabilitado?: boolean;
};
const proximo = "/icons/proximo.png";
const anterior = "/icons/anterior.png";

export const TAMANHO_PAGINA = 20;

const Paginacao = ({ pagina, podeAvancar, aoMudarPagina, desabilitado = false }: PaginacaoProps) => {
    const podeVoltar = pagina > 1 && !desabilitado;
    const podeIr = podeAvancar && !desabilitado;
    return (
        <nav className="flex justify-center items-center gap-2" aria-label="Paginação">
            <button type="button" aria-label="Página anterior" disabled={!podeVoltar}
                onClick={() => aoMudarPagina(pagina - 1)}
                className="rounded hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                <img src={anterior} alt="" className="h-8 p-1" />
            </button>

            <p className="text-sm color-4E4E4E text-center" aria-live="polite">
                Página {pagina}
            </p>

            <button type="button" aria-label="Próxima página" disabled={!podeIr}
                onClick={() => aoMudarPagina(pagina + 1)}
                className="rounded hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                <img src={proximo} alt="" className="h-8 p-1" />
            </button>
        </nav>
    );
};

export default Paginacao;
