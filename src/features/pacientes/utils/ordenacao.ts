import type { Atendimento } from "../../../api/types/atendimento";
import { comecaCom } from "../../../shared/utils/texto";

const comparar = (a: string | null | undefined, b: string | null | undefined) =>
    (a ?? "").localeCompare(b ?? "", "pt-BR", { numeric: true, sensitivity: "base" });

export const ordenarAtendimentos = (atendimentos: Atendimento[], ordem: string): Atendimento[] =>
    [...atendimentos].sort((a, b) => {
        switch (ordem) {
            case "leito":
                return comparar(a.leito?.descricao ?? a.leito?.resumo, b.leito?.descricao ?? b.leito?.resumo);
            case "nome":
                return comparar(a.paciente?.nome, b.paciente?.nome);
            case "status":
                return comparar(a.status, b.status);
            case "atendimento":
                return a.id - b.id;
            default:
                return 0;
        }
    });

export const filtrarEOrdenarAtendimentos = (atendimentos: Atendimento[], nome: string, ordem: string): Atendimento[] =>
    ordenarAtendimentos(atendimentos.filter((a) => comecaCom(a.paciente?.nome, nome)), ordem);
