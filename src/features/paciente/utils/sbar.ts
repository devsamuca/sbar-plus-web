import type { Sbar, CreateSbarRequest } from "../../../api/types/sbar";
import type { CampoTextoSbar, ErrosSbar } from "../types/sbar";
import type { ErrosClassificacaoClinica } from "../types/classificacaoClinica";

export const LIMITES_SBAR: Record<CampoTextoSbar, number> = {
    diagnosticoAtual: 2000,
    metasSeguranca: 2000,
    procedimentos: 2000,
    alergias: 2000,
    comorbidades: 2000,
    avConsciencia: 2000,
    avRespiratorio: 2000,
    avAlimentacao: 2000,
    locomocao: 2000,
    medicacoes: 2000,
    curativos: 2000,
    dispositivosVasculares: 2000,
    drenagem: 2000,
    cuidadosEspecificos: 2000,
    outros: 500,
    eliminacoesDiurno: 2000,
    eliminacoesNoturno: 2000,
    antibioticos: 2000,
    medicacoesEspeciais: 2000,
    drogas: 2000,
    sedoanalgesia: 2000,
    outras: 500,
    dsEventosAdversos: 1000,
};

export const ROTULOS_SBAR: Record<CampoTextoSbar, string> = {
    diagnosticoAtual: "Diagnóstico médico atual",
    metasSeguranca: "Metas de segurança",
    procedimentos: "Procedimentos",
    alergias: "Alergias",
    comorbidades: "Comorbidades",
    avConsciencia: "Consciência",
    avRespiratorio: "Padrão respiratório",
    avAlimentacao: "Alimentação",
    locomocao: "Locomoção",
    medicacoes: "Medicações",
    curativos: "Curativos",
    dispositivosVasculares: "Dispositivos vasculares",
    drenagem: "Drenagem",
    cuidadosEspecificos: "Cuidados específicos",
    outros: "Outros",
    eliminacoesDiurno: "Eliminações diurno",
    eliminacoesNoturno: "Eliminações noturno",
    antibioticos: "Antibióticos",
    medicacoesEspeciais: "Medicações especiais",
    drogas: "Drogas",
    sedoanalgesia: "Sedoanalgesia",
    outras: "Outras informações",
    dsEventosAdversos: "Descrição do evento adverso",
};

const texto = (valor: string | null | undefined) => (valor ?? "").trim();

export const montarPayloadSbar = (sbar: Sbar, atendimento: number): CreateSbarRequest => ({
    atendimento,
    diagnosticoAtual: texto(sbar?.situacao?.diagnostico),
    metasSeguranca: texto(sbar?.situacao?.metasSeguranca),
    alergias: texto(sbar?.background?.alergias),
    comorbidades: texto(sbar?.background?.comorbidades),
    avConsciencia: texto(sbar?.avaliacao?.consciencia),
    avRespiratorio: texto(sbar?.avaliacao?.respiratorio),
    procedimentos: texto(sbar?.situacao?.procedimentos),
    avAlimentacao: texto(sbar?.avaliacao?.alimentacao),
    locomocao: texto(sbar?.avaliacao?.locomocao),
    medicacoes: texto(sbar?.avaliacao?.medicacoes),
    curativos: texto(sbar?.avaliacao?.curativos),
    dispositivosVasculares: texto(sbar?.avaliacao?.dispositivosVasculares),
    drenagem: texto(sbar?.avaliacao?.drenagem),
    cuidadosEspecificos: texto(sbar?.recomendacao?.cuidadosEspecificos),
    outros: texto(sbar?.recomendacao?.outros),
    eliminacoesDiurno: texto(sbar?.eliminacoes?.diurno),
    eliminacoesNoturno: texto(sbar?.eliminacoes?.noturno),
    antibioticos: texto(sbar?.outros?.antibioticos),
    medicacoesEspeciais: texto(sbar?.outros?.medicacoesEspeciais),
    drogas: texto(sbar?.outros?.drogas),
    sedoanalgesia: texto(sbar?.outros?.sedoanalgesia),
    ambulacao: "",
    outras: texto(sbar?.outros?.outras),
    perfilCcih: texto(sbar?.outros?.perfilCCIH),
    eventosAdversos: texto(sbar?.outros?.eventosAdversos),
    dsEventosAdversos: texto(sbar?.outros?.descricaoEvento),
});

const TAMANHO_MAXIMO_CLASSIFICACAO = 500;

const validarCampoClassificacao = (valor: string | undefined, rotulo: string): string | undefined => {
    const normalizado = valor?.trim() ?? "";
    if (normalizado.length === 0) return `${rotulo} é obrigatório.`;
    if (normalizado.length > TAMANHO_MAXIMO_CLASSIFICACAO) return `${rotulo} deve ter no máximo ${TAMANHO_MAXIMO_CLASSIFICACAO} caracteres.`;
    return undefined;
};

export const validarClassificacaoClinica = (
    perfilCcih: string | undefined,
    eventosAdversos: string | undefined
): ErrosClassificacaoClinica => {
    const erros: ErrosClassificacaoClinica = {};
    const erroPerfil = validarCampoClassificacao(perfilCcih, "Perfil CCIH");
    const erroEventos = validarCampoClassificacao(eventosAdversos, "Eventos adversos");
    if (erroPerfil) erros.perfilCcih = erroPerfil;
    if (erroEventos) erros.eventosAdversos = erroEventos;
    return erros;
};

export const validarSbar = (payload: CreateSbarRequest): ErrosSbar => {
    const erros: ErrosSbar = {};
    const campos = Object.keys(LIMITES_SBAR) as CampoTextoSbar[];

    campos.forEach((campo) => {
        const maximo = LIMITES_SBAR[campo];
        if (payload[campo].length > maximo) {
            erros[campo] = `${ROTULOS_SBAR[campo]} deve ter no máximo ${maximo} caracteres (atual: ${payload[campo].length}).`;
        }
    });

    const classificacao = validarClassificacaoClinica(payload.perfilCcih, payload.eventosAdversos);
    if (classificacao.perfilCcih) erros.perfilCcih = classificacao.perfilCcih;
    if (classificacao.eventosAdversos) erros.eventosAdversos = classificacao.eventosAdversos;

    const algumPreenchido = campos.some((campo) => campo !== "dsEventosAdversos" && payload[campo].length > 0);
    if (!algumPreenchido) {
        erros.geral = "Preencha ao menos um campo descritivo do SBAR para salvar.";
    }

    return erros;
};

export const possuiErros = (erros: object): boolean => Object.keys(erros).length > 0;
