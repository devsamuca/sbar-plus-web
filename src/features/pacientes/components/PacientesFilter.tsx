import PrintButton from "../../../shared/components/buttons/PrintButton"
import RefreshButton from "../../../shared/components/buttons/RefreshButton"
import { API_URL, abrirPdf, notificarErro } from "../../../api/client"
import useToastfy from "../../../shared/hooks/useToastfy"
import { useState } from "react"
import type { Atendimento } from "../../../api/types/atendimento";

export type PacientesFilterProps = {
    pacienteName: string;
    setPacienteName: (pacienteName: string) => void;
    orderBy: string;
    setOrderBy: (orderBy: string) => void;
    atendimentos: Atendimento[];
    getAtendimentos: () => void;
    unidadeId: string;
    type: 'unidade' | 'origem';
}
const PacientesFilter = (props: PacientesFilterProps) => {
    const { toAstError } = useToastfy();
    const [isReportLoading, setIsReportLoading] = useState(false);
    const [isSbarLoading, setIsSbarLoading] = useState(false);
    const rotuloLocal = props.type === 'unidade' ? 'unidade' : 'origem';
    const localSelecionado = props.unidadeId !== '' && props.unidadeId !== '0';
    const avisoSemLocal = `Selecione uma ${rotuloLocal} para gerar o relatório`;
    const urlRelatorio = `${API_URL}/relatorios/sinais-vitais/${props.type}/${props.unidadeId}`;

    const handlePrint = async () => {
        setIsReportLoading(true);
        const resultado = await abrirPdf(urlRelatorio, "Erro ao buscar relatório. Tente novamente.",
            `relatorio-sinais-vitais-${props.type}-${props.unidadeId}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsReportLoading(false);
    }

    const handleImprimirSbar = async () => {
        setIsSbarLoading(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/sbar/${props.type}/${props.unidadeId}`,
            `Erro ao gerar o SBAR da ${rotuloLocal}. Tente novamente.`,
            `sbar-${props.type}-${props.unidadeId}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsSbarLoading(false);
    }

    return (
        <>
            <div>
                <hgroup className="flex flex-row gap-4 items-end mb-4 border border-BBBEC0 py-4 px-5 flex-wrap rounded-xl">
                    <div className="flex flex-col gap-1 max-md:w-full">
                        <label htmlFor="paciente" className="color-4E4E4E text-sm font-bold">Nome do Paciente</label>
                        <input type="text"
                            name="paciente"
                            id="paciente"
                            placeholder="Digite o nome do paciente..."
                            value={props.pacienteName}
                            onChange={(e) => props.setPacienteName(e.target.value.toUpperCase())}
                            className="border border-BBBEC0 px-2 py-1  w-60 text-sm rounded-md color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto" />
                    </div>
                    <div className="flex flex-col gap-1 max-md:w-full">
                        <label htmlFor="ordenar" className="color-4E4E4E text-sm font-bold">Ordenar por:</label>
                        <select name="ordenar"
                            id="ordenar"
                            className="border-BBBEC0 p-1 px-2  text-sm w-40 rounded-md color-4E4E4E disabled:cursor-not-allowed max-sm:w-auto"
                            value={props.orderBy}
                            onChange={(e) => props.setOrderBy(e.target.value)}>
                            <option value="leito">Leito</option>
                            <option value="nome">Nome</option>
                            <option value="status">Status</option>
                            <option value="atendimento">Atendimento</option>
                        </select>
                    </div>
                    <div className="flex flex-row gap-1 flex-wrap">

                        <RefreshButton onClick={() => props.getAtendimentos()} />
                        <PrintButton text="Imprimir sinais vitais"
                            title={localSelecionado ? `Sinais vitais dos pacientes da ${rotuloLocal}` : avisoSemLocal}
                            isdisabled={!localSelecionado || props.atendimentos.length === 0 || isReportLoading} onClick={handlePrint} isLoading={isReportLoading} />
                        <PrintButton text="Imprimir SBAR"
                            title={localSelecionado
                                ? `Último SBAR de cada paciente internado na ${rotuloLocal}`
                                : avisoSemLocal}
                            isdisabled={!localSelecionado || props.atendimentos.length === 0 || isSbarLoading}
                            onClick={handleImprimirSbar} isLoading={isSbarLoading} />
                    </div>
                </hgroup>
            </div>
        </>
    )
}

export default PacientesFilter