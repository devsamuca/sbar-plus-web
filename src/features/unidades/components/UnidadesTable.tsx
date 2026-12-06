import React, { useState } from "react"
import { useNavigate } from "react-router-dom";
const sinalDeSetaParaBaixoParaNavegar = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
import type { UnidadeResumo } from "../../../api/types/unidade";

const UnidadesTable = (props: { unidades: UnidadeResumo[] }) => {
    const [rowSelected, setRowSelected] = useState<number | null>(null);
    const navigate = useNavigate();

    const colunas: { rotulo: string, dica: string, valor: (u: UnidadeResumo) => number }[] = [
        { rotulo: "Leitos Totais", dica: "Todos os leitos cadastrados (ativos + inativos)", valor: (u) => u.totalLeitos },
        { rotulo: "Leitos Ativos", dica: "Ocupados + disponíveis + indisponíveis", valor: (u) => u.leitosAtivos },
        { rotulo: "Leitos Disponíveis", dica: "Leitos ativos vagos", valor: (u) => u.leitosVagos },
        { rotulo: "Leitos Ocupados", dica: "Leitos ativos ocupados", valor: (u) => u.leitosOcupados },
        { rotulo: "Indisponíveis", dica: "Leitos ativos em manutenção, limpeza, bloqueio ou outra situação", valor: (u) => u.leitosIndisponiveis },
        { rotulo: "Inativos", dica: "Leitos desativados", valor: (u) => u.leitosInativos },
        { rotulo: "Pacientes Internados", dica: "Atendimentos internados na unidade", valor: (u) => u.pacientesInternados },
    ];

    const divergente = (u: UnidadeResumo) => u.pacientesInternados !== u.leitosOcupados;

    return (
        <>
            <>
                <p className='text-sm color-4E4E4E w-full text-left'>Total de Unidades: {props.unidades.length}</p>
                <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                    <table className="w-full border-collapse ">
                        <thead className="sticky">
                            <tr className="bg-138CBD text-white text-left">
                                <th className="py-1.5 px-4 text-sm">Unidade/UTI</th>
                                {colunas.map((coluna) => (
                                    <th key={coluna.rotulo} title={coluna.dica} className="py-1.5 px-4 text-sm max-md:hidden">{coluna.rotulo}</th>
                                ))}
                                <th className="py-1.5 px-4 text-sm">Status</th>
                                <th className="py-1.5 px-4 text-sm hidden max-md:block">Mais</th>
                            </tr>
                        </thead>
                        <tbody>
                            {props.unidades.map((unidade, index) => (
                                <React.Fragment key={unidade.id}>
                                    <tr key={unidade.id} className={` transition-all duration-100 cursor-pointer hover:bg-green-200
                                ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                                        <td onClick={() => { navigate(`/unidades/${unidade.id}`) }} className="py-1.5 px-4 text-sm  color-4E4E4E">{unidade.descricao}</td>
                                        {colunas.map((coluna) => (
                                            <td key={coluna.rotulo} onClick={() => { navigate(`/unidades/${unidade.id}`) }}
                                                className={`py-1.5 px-4 text-sm color-4E4E4E max-md:hidden ${coluna.rotulo === "Pacientes Internados" && divergente(unidade) ? "text-red-600 font-semibold" : ""}`}
                                                title={coluna.rotulo === "Pacientes Internados" && divergente(unidade) ? "Quantidade de pacientes internados difere dos leitos ocupados" : undefined}>
                                                {coluna.valor(unidade)}
                                            </td>
                                        ))}
                                        <td onClick={() => { navigate(`/unidades/${unidade.id}`) }} className="py-1.5 px-4 text-sm  color-4E4E4E">
                                            <span className={`px-2 py-0.5 rounded-full text-white text-sm  ${unidade.status === 'Ativo' ? 'bg-138CBD' : 'bg-gray-500'}`}>
                                                {unidade.status}
                                            </span>
                                        </td>
                                        <td className="py-1.5 px-4 text-sm hidden max-md:block">
                                            <button type="button" className="text-white py-1 px-2 rounded-md text-sm hover:cursor-pointer"
                                                onClick={() => setRowSelected(rowSelected === unidade.id + 1 ? null : unidade.id + 1)}>
                                                <img src={sinalDeSetaParaBaixoParaNavegar} alt="Seta" className={`h-2 ${rowSelected === unidade.id + 1 ? 'rotate-180' : ''}`} />
                                            </button>
                                        </td>
                                    </tr>

                                    <tr className={`hidden transition-all duration-100 cursor-pointer hover:bg-green-200
                                        ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}
                                        ${rowSelected === unidade.id + 1 ? 'table-row' : ''}`}>
                                        <td colSpan={3}>

                                            <div className="flex gap-2 flex-col p-3 inset-shadow">
                                                {colunas.map((coluna) => (
                                                    <p key={coluna.rotulo} className="text-sm color-4E4E4E">
                                                        <span className="font-bold">{coluna.rotulo}: </span>
                                                        <span> {coluna.valor(unidade)}</span>
                                                    </p>
                                                ))}
                                                <p className="text-sm color-4E4E4E">
                                                    <span className="font-bold">Status: </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-white text-sm ml-1
                                                    ${unidade.status === 'Ativo' ? 'bg-138CBD' : 'bg-gray-500'}`}>
                                                        {unidade.status}
                                                    </span>
                                                </p>
                                            </div>

                                        </td>
                                    </tr>
                                </React.Fragment>
                            ))}

                        </tbody>
                    </table>
                </div>
            </>
        </>
    )
}

export default UnidadesTable
