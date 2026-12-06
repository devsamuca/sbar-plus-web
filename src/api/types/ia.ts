export type AnaliseClinica = {
    resumo: string;
    gravidade: string;
    anomalias: string[];
    inconsistencias: string[];
    riscos: string[];
    atencao_imediata: string[];
    dados_faltantes: string[];
    recomendacoes: string[];
    evolucao: string[];
};

export type AnaliseAtendimentoResponse = {
    atendimento: number;
    resposta: AnaliseClinica;
};
