import { formatarData } from "../../../shared/utils/datas";
import React, { useState } from "react";
import type { Atendimento } from "../../../api/types/atendimento";
import { useNavigate } from "react-router-dom";
import { faixaEscoreNews2 } from "../../../shared/utils/escoreNews2";

export type PacientesTableProps = {
    filteredAtendimentos: Atendimento[];
    tipo?: 'unidade' | 'origem';
}
const setaBaixoNavegar = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
const PacientesTable = (props: PacientesTableProps) => {
    const navigate = useNavigate();
    const [rowSelected, setRowSelected] = useState<number | null>(null);
    const exibirLeito = props.tipo !== 'origem';
    const statusDestaque = props.tipo === 'origem' ? 'Em Atendimento' : 'Internado';
    return (
        <>
            {
                props.filteredAtendimentos.map((atendimento: Atendimento, index: number) => (
                    <React.Fragment key={atendimento.id}>
                        <tr className={` transition-all duration-100 cursor-pointer hover:bg-green-200
                                ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                            <td className="py-2 px-4 text-sm color-4E4E4E"
                                onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                {atendimento.id}

                            </td>
                            <td className="py-2 px-4 text-sm color-4E4E4E"
                                onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                {atendimento.paciente?.nome}

                            </td>
                            <td className="py-2 px-4 text-sm text-ink text-center"
                                onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                {atendimento.escore == null ? (
                                    <span className="text-muted" title="Sem sinais vitais com escore">-</span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5" title={faixaEscoreNews2(atendimento.escore).rotulo}>
                                        <span aria-hidden="true" className={`inline-block h-3 w-3 rounded-full ${faixaEscoreNews2(atendimento.escore).classe}`} />
                                        {atendimento.escore}
                                        <span className="sr-only">{faixaEscoreNews2(atendimento.escore).rotulo}</span>
                                    </span>
                                )}
                            </td>
                            {exibirLeito && <td className="py-2 px-4 text-sm color-4E4E4E max-md:hidden" onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                {atendimento.leito?.resumo}
                            </td>}
                            <td className="py-2 px-4 text-sm color-4E4E4E max-xl:hidden" onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                {formatarData(atendimento.dataAtendimento)}
                            </td>
                            <td className={`py-2 px-4 text-sm color-4E4E4E max-lg:hidden text-center`} onClick={() => navigate(`/pacientes/${atendimento.id}`)}>
                                <span className={`px-2 py-0.5 rounded-full text-white text-sm text-center
                                    ${atendimento.status === statusDestaque ? 'bg-beae02' : 'bg-13BD73'}`}>
                                    {atendimento.status}
                                </span>
                            </td>
                            <td className="py-2 px-4 text-sm color-4E4E4E max-lg:hidden text-center">
                                {atendimento.plantao ? (
                                    <span className="px-2 py-0.5 rounded-full text-white text-sm bg-138CBD">Sim</span>) :
                                    (<span className="px-2 py-0.5 rounded-full text-white text-sm bg-gray-400">Não</span>)}
                            </td>
                            <td className="py-1.5 px-4 text-sm hidden max-lg:block">
                                <button type="button" className="text-white py-1 px-2 rounded-md text-sm hover:cursor-pointer"
                                    aria-label="Mais detalhes" aria-expanded={rowSelected === atendimento.id + 1}
                                    onClick={() => setRowSelected(rowSelected === atendimento.id + 1 ? null : atendimento.id + 1)}>
                                    <img src={setaBaixoNavegar} alt="Seta" className={`h-2 ${rowSelected === atendimento.id + 1 ? 'rotate-180' : ''}`} />
                                </button>
                            </td>
                        </tr>
                        <tr className={`hidden transition-all duration-100 cursor-pointer hover:bg-green-200 
                                    ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}
                                    ${rowSelected === atendimento.id + 1 ? 'table-row' : ''}`}>
                            <td colSpan={5}>

                                <div className="flex gap-2 flex-col p-3 inset-shadow">
                                    {exibirLeito && <p className="text-sm color-4E4E4E">
                                        <span className="font-bold">Leito: </span>
                                        <span> {atendimento.leito?.resumo}</span>
                                    </p>}
                                    <p className="text-sm color-4E4E4E">
                                        <span className="font-bold">Data: </span>
                                        <span> {formatarData(atendimento.dataAtendimento)}</span>
                                    </p>
                                    <p className="text-sm color-4E4E4E">
                                        <span className="font-bold">Status: </span>
                                        <span> {atendimento.status}</span>
                                    </p>
                                    <p className="text-sm color-4E4E4E">
                                        <span className="font-bold">Plantão: </span>
                                        <span> {atendimento.plantao ? 'Sim' : 'Não'}</span>
                                    </p>
                                </div>

                            </td>
                        </tr>
                    </React.Fragment>
                ))
            }
        </>
    )
}

export default PacientesTable