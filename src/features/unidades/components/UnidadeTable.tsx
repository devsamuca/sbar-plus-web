import React, { useState } from "react"
import type { Leito } from "../../../api/types/leito";

export type UnidadeTableProps = {
    leitos: Leito[];
}
const sinalDeSetaParaBaixoParaNavegar = "/icons/sinal-de-seta-para-baixo-para-navegar.png";
const UnidadeTable = (props: UnidadeTableProps) => {
    const [leitoSelecionado, setLeitoSelecionado] = useState<number | null>(null);
    return (
        <>
            {props.leitos?.map((leito, index) => (
                <React.Fragment key={leito.id}>
                    <tr className={` ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`} key={leito.id}>
                        <td className="py-1.5 px-4 text-sm">
                            {leito.id}
                        </td>

                        <td className="py-1.5 px-4 text-sm">
                            {leito.descricao}
                        </td>

                        <td className="px-4 py-0.5 text-sm max-md:hidden">

                            <span className={`${leito.status === 'Ativo' ? 'bg-138CBD' : 'bg-4E4E4E'}
                                                 text-white py-0.5 px-2 rounded text-sm`}>
                                {leito.status}
                            </span>

                        </td>

                        <td className="py-1.5 px-4 text-sm max-lg:hidden">
                            <p className={`px-2 py-0.5 rounded text-sm w-25
                                                    ${leito.ocupacao === 'Vago' ? 'bg-4CAF50' :
                                    leito.ocupacao === 'Ocupado' ? 'bg-BD1313' :
                                        leito.ocupacao === 'Manutenção' ? 'bg-beae02' : 'bg-ACACAC'} text-white`}>
                                {leito.ocupacao}
                            </p>
                        </td>
                        <td className="py-1.5 px-4 text-sm hidden max-lg:block">
                            <button type="button" className="text-white py-1 px-2 rounded-md text-sm hover:cursor-pointer"
                                onClick={() => setLeitoSelecionado(leitoSelecionado === leito.id ? null : leito.id)}>
                                <img src={sinalDeSetaParaBaixoParaNavegar} alt="Seta" className={`h-2 ${leitoSelecionado === leito.id ? 'rotate-180' : ''}    `} />
                            </button>
                        </td>
                    </tr>
                    <tr className={`transition-all duration-100
                                                ${leitoSelecionado === leito.id ? 'table-row' : 'hidden'}`}>
                        <td colSpan={4}>

                            <div className="flex gap-2 flex-col p-3 inset-shadow">
                                <p className="text-sm color-4E4E4E">
                                    <span className="font-bold">Ocupação: </span>
                                    {leito.ocupacao}
                                </p>
                                <p className="text-sm color-4E4E4E">
                                    <span className="font-bold">Status: </span>
                                    {leito.ocupacao}
                                </p>
                            </div>

                        </td>
                    </tr>
                </React.Fragment>
            ))}
        </>
    )
}

export default UnidadeTable