import { Activity } from "react";

export type AcoesPacienteProps = {
    descricaoAlteracoes: string;
    aoAbrirHistorico: () => void;
    aoImprimir: () => void;
    isLoadingReport: boolean;
    aoSalvarSbar: () => void;
    isSaving: boolean;
    salvarDesabilitado: boolean;
};
const LoadingGif = "/gif/loading.gif";
const historia = "/icons/historia-white.png";
const marcapagina = "/icons/marca-paginas.png";
const impressoraComPapel = "/icons/impressora-com-papel.png";

const classeBotao = "rounded-md text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed";

const AcoesPaciente = (props: AcoesPacienteProps) => (
    <hgroup className="flex flex-row justify-center items-center gap-2 flex-wrap max-md:gap-1 max-md:justify-start">
        {props.descricaoAlteracoes && (
            <span role="status" className="text-xs color-FF5619 font-semibold">
                Alterações não salvas: {props.descricaoAlteracoes}
            </span>
        )}
        <button type="button" className={`bg-00A4A4 ${classeBotao}`} onClick={props.aoAbrirHistorico}>
            Histórico
            <img src={historia} alt="Limpar" className="h-3.5" loading="lazy" />
        </button>
        <button type="button" className={`bg-138CBD ${classeBotao}`}
            onClick={props.aoImprimir}
            disabled={props.isLoadingReport}>
            <Activity mode={props.isLoadingReport ? 'visible' : 'hidden'}>
                <img src={LoadingGif} alt='Loading...' className="loading h-4" loading="lazy" />
            </Activity>
            <Activity mode={!props.isLoadingReport ? 'visible' : 'hidden'}>
                Imprimir
                <img src={impressoraComPapel} alt="Imprimir"
                    className='h-4 max-md:h-3' loading="lazy" />
            </Activity>
        </button>
        <button type="button"
            title="Salva o SBAR (os sinais vitais têm botão próprio)"
            className={`bg-15B46F ${classeBotao} disabled:opacity-60`}
            onClick={props.aoSalvarSbar}
            disabled={props.salvarDesabilitado}>
            <Activity mode={props.isSaving ? 'visible' : 'hidden'}>
                <img src={LoadingGif} alt='Loading...' className="loading h-4" loading="lazy" />
            </Activity>
            <Activity mode={!props.isSaving ? 'visible' : 'hidden'}>
                Salvar SBAR
                <img src={marcapagina} alt="Marcar Páginas" className="h-3" loading="lazy" />
            </Activity>
        </button>
    </hgroup>
);

export default AcoesPaciente;
