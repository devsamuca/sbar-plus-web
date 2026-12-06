import type { Atendimento } from "./atendimento";
import type { Usuario } from "./usuario";

export type SbarSituacao = {
    diagnostico: string | null;
    metasSeguranca: string | null;
    procedimentos: string | null;
};

export type SbarBackground = {
    alergias: string | null;
    comorbidades: string | null;
};

export type SbarAvaliacao = {
    consciencia: string | null;
    respiratorio: string | null;
    alimentacao: string | null;
    locomocao: string | null;
    medicacoes: string | null;
    curativos: string | null;
    dispositivosVasculares: string | null;
    drenagem: string | null;
};

export type SbarEliminacoes = {
    diurno: string | null;
    noturno: string | null;
};

export type SbarRecomendacao = {
    cuidadosEspecificos: string | null;
    outros: string | null;
};

export type SbarOutros = {
    perfilCCIH: string | null;
    drogas: string | null;
    antibioticos: string | null;
    eventosAdversos: string | null;
    descricaoEvento: string | null;
    medicacoesEspeciais: string | null;
    sedoanalgesia: string | null;
    ambulacao: string | null;
    outras: string | null;
};

export type Sbar = {
    id: number;
    atendimento: Atendimento;
    usuario: Usuario;
    dataRegistro: string;
    situacao: SbarSituacao;
    background: SbarBackground;
    avaliacao: SbarAvaliacao;
    eliminacoes: SbarEliminacoes;
    recomendacao: SbarRecomendacao;
    outros: SbarOutros;
};

export type SbarResumo = {
    id: number;
    dataRegistro: string;
    usuario: Usuario;
};

export type CreateSbarRequest = {
    atendimento: number;
    diagnosticoAtual: string;
    metasSeguranca: string;
    alergias: string;
    comorbidades: string;
    avConsciencia: string;
    avRespiratorio: string;
    procedimentos: string;
    avAlimentacao: string;
    locomocao: string;
    medicacoes: string;
    curativos: string;
    dispositivosVasculares: string;
    drenagem: string;
    cuidadosEspecificos: string;
    outros: string;
    eliminacoesDiurno: string;
    eliminacoesNoturno: string;
    antibioticos: string;
    medicacoesEspeciais: string;
    drogas: string;
    sedoanalgesia: string;
    ambulacao: string;
    outras: string;
    perfilCcih: string;
    eventosAdversos: string;
    dsEventosAdversos: string;
};
