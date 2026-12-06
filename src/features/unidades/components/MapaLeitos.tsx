import { Link } from "react-router-dom";
import type { Atendimento } from "../../../api/types/atendimento";
import type { Leito } from "../../../api/types/leito";
import { faixaEscoreNews2 } from "../../../shared/utils/escoreNews2";

export type MapaLeitosProps = {
    leitos: Leito[];
    atendimentos: Atendimento[];
};

const CLASSES_OCUPACAO: Record<string, string> = {
    Vago: "bg-4CAF50",
    Ocupado: "bg-BD1313",
    "Manutenção": "bg-beae02",
};

const classeOcupacao = (ocupacao: string | null) => CLASSES_OCUPACAO[ocupacao ?? ""] ?? "bg-ACACAC";

const MapaLeitos = ({ leitos, atendimentos }: MapaLeitosProps) => {
    const atendimentoPorLeito = new Map(
        atendimentos.filter((a) => a.leito?.id != null).map((a) => [a.leito.id, a]));

    return (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3" aria-label="Mapa de leitos">
            {leitos.map((leito) => {
                const atendimento = leito.id != null ? atendimentoPorLeito.get(leito.id) : undefined;
                const faixa = atendimento?.escore != null ? faixaEscoreNews2(atendimento.escore) : null;
                const inativo = leito.status !== "Ativo";

                const conteudo = (
                    <>
                        <div className="flex flex-row justify-between items-start gap-2">
                            <span className="text-sm font-bold text-ink truncate" title={leito.resumo ?? undefined}>
                                {leito.descricao ?? leito.resumo ?? `Leito ${leito.id}`}
                            </span>
                            <span className={`text-[11px] text-white px-2 py-0.5 rounded-full whitespace-nowrap ${classeOcupacao(leito.ocupacao)}`}>
                                {leito.ocupacao ?? "Desconhecido"}
                            </span>
                        </div>
                        {leito.enfermaria && <span className="text-xs text-gray-500 truncate">{leito.enfermaria}</span>}

                        {atendimento ? (
                            <div className="flex flex-col gap-1 mt-1">
                                <span className="text-xs font-semibold text-ink line-clamp-2">{atendimento.paciente?.nome}</span>
                                <div className="flex flex-row flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink">
                                    <span className="flex items-center gap-1">
                                        <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-full ${faixa?.classe ?? "bg-gray-300"}`} />
                                        NEWS2 {atendimento.escore ?? "-"}
                                        {faixa && <span className="sr-only">{faixa.rotulo}</span>}
                                    </span>
                                    <span>SBAR no plantão: <strong>{atendimento.plantao ? "Sim" : "Não"}</strong></span>
                                    {atendimento.recebidoNoPlantao != null && (
                                        <span>Recebido: <strong>{atendimento.recebidoNoPlantao ? "Sim" : "Não"}</strong></span>
                                    )}
                                </div>
                            </div>
                        ) : leito.ocupacao === "Ocupado" ? (
                            <span className="text-xs text-gray-500 mt-1">Ocupado sem atendimento listado</span>
                        ) : null}
                        {inativo && <span className="text-[11px] text-gray-500">{leito.status ?? "Status desconhecido"}</span>}
                    </>
                );

                const classeCartao = `h-full flex flex-col gap-1 rounded-xl border p-3 transition duration-100
                    ${faixa && faixa.classe !== "bg-ok" ? (faixa.classe === "bg-danger" ? "border-red-400" : "border-amber-400") : "border-gray-200"}
                    ${inativo ? "opacity-60" : ""}`;

                return (
                    <li key={leito.id ?? leito.descricao}>
                        {atendimento ? (
                            <Link to={`/pacientes/${atendimento.id}`} className={`${classeCartao} hover:bg-green-50 hover:scale-102`}
                                aria-label={`${leito.descricao ?? leito.resumo}: ${atendimento.paciente?.nome}, NEWS2 ${atendimento.escore ?? "sem registro"}`}>
                                {conteudo}
                            </Link>
                        ) : (
                            <div className={`${classeCartao} bg-gray-50`}>{conteudo}</div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
};

export default MapaLeitos;
