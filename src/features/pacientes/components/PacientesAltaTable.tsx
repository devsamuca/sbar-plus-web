import { formatarData, formatarHora } from "../../../shared/utils/datas";
import React, { useState } from "react"
import type { Atendimento } from "../../../api/types/atendimento";

export type PacientesAltaTableProps = {
    atendimentos: Atendimento[];
    getHistorico: (atendimento: string) => void;
    setIsShow: (isShow: boolean) => void;
}
const setaBaixoNavegar = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
const PacientesAltaTable = (props: PacientesAltaTableProps) => {
    const [rowSelected, setRowSelected] = useState<number | null>(null);
    return (
        <>
            {props.atendimentos.map((atendimento, index) => (
                <React.Fragment key={atendimento.id}>
                    <tr className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'} transition-all duration-100 cursor-pointer hover:bg-green-200`}>
                        <td className="py-2 px-4 text-sm color-4E4E4E"
                            onClick={() => { props.getHistorico(atendimento.id.toString()); props.setIsShow(true); }}>{atendimento.id}</td>
                        <td className="py-2 px-4 text-sm color-4E4E4E"
                            onClick={() => { props.getHistorico(atendimento.id.toString()); props.setIsShow(true); }}>{atendimento.paciente?.nome}</td>
                        <td className="py-2 px-4 text-sm color-4E4E4E max-md:hidden"
                            onClick={() => { props.getHistorico(atendimento.id.toString()); props.setIsShow(true); }}>
                            {formatarData(atendimento.dataAlta)}
                        </td>
                        <td className="py-2 px-4 text-sm color-4E4E4E max-md:hidden"
                            onClick={() => { props.getHistorico(atendimento.id.toString()); props.setIsShow(true); }}>
                            {formatarHora(atendimento.dataAlta)}
                        </td>
                        <td className="py-2 px-4 text-sm color-4E4E4E max-md:hidden"
                            onClick={() => { props.getHistorico(atendimento.id.toString()); props.setIsShow(true); }}>
                            {atendimento.motivoAlta?.descricao}
                        </td>
                        <td className="py-2 px-4 text-sm color-4E4E4E hidden max-md:block">
                            <button type="button" className="text-white py-1 px-2 cursor-pointer rounded-md" onClick={() => {
                                setRowSelected(rowSelected === atendimento.id + 1 ? null : atendimento.id + 1);
                            }}>
                                <img src={setaBaixoNavegar} alt="Seta" className={`h-2 ${rowSelected === atendimento.id + 1 ? 'rotate-180' : ''}`} />
                            </button>
                        </td>
                    </tr>
                    <tr className={`hidden transition-all duration-100 cursor-pointer hover:bg-green-200 
                                    ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}
                                    ${rowSelected === atendimento.id + 1 ? 'table-row' : ''}`}>
                        <td colSpan={4}>

                            <div className="flex gap-2 flex-col p-3 inset-shadow">
                                <p className="text-sm color-4E4E4E">
                                    <span className="font-bold">Data de Atendimento: </span>
                                    <span> {formatarData(atendimento.dataAtendimento)}</span>
                                </p>
                                <p className="text-sm color-4E4E4E">
                                    <span className="font-bold">Leito: </span>
                                    <span> {atendimento.leito?.descricao}</span>
                                </p>

                                <p className="text-sm color-4E4E4E">
                                    <span className="font-bold">Motivo de Alta: </span>
                                    <span> {atendimento.motivoAlta?.descricao}</span>
                                </p>
                            </div>

                        </td>
                    </tr>
                </React.Fragment>
            ))}
        </>
    )
}

export default PacientesAltaTable