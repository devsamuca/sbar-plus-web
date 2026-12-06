import type { CreateSbarRequest, Sbar } from "../../../api/types/sbar";
import { ROTULOS_SBAR, montarPayloadSbar } from "./sbar";

type CampoComparavel = Exclude<keyof CreateSbarRequest, "atendimento" | "ambulacao">;

const ROTULOS: Record<CampoComparavel, string> = {
    ...ROTULOS_SBAR,
    perfilCcih: "Perfil CCIH",
    eventosAdversos: "Eventos adversos",
};

const ORDEM: CampoComparavel[] = [
    "perfilCcih", "eventosAdversos", "dsEventosAdversos", "diagnosticoAtual", "metasSeguranca", "procedimentos",
    "alergias", "comorbidades",
    "avConsciencia", "avRespiratorio", "avAlimentacao", "locomocao", "medicacoes", "curativos", "dispositivosVasculares", "drenagem",
    "eliminacoesDiurno", "eliminacoesNoturno",
    "cuidadosEspecificos", "outros",
    "antibioticos", "medicacoesEspeciais", "drogas", "sedoanalgesia", "outras",
];

export const TOTAL_CAMPOS_COMPARADOS = ORDEM.length;

export type TipoMudanca = "incluido" | "removido" | "alterado";

export type TrechoDiferenca = { tipo: "igual" | "incluido" | "removido"; texto: string };

export type MudancaCampo = {
    campo: CampoComparavel;
    rotulo: string;
    tipo: TipoMudanca;
    anterior: string;
    atual: string;
    trechos: TrechoDiferenca[];
};

const LIMITE_CELULAS = 400_000;
const PROPORCAO_MINIMA_COMUM = 0.4;

const dividir = (texto: string) => texto.split(/(\s+)/).filter((parte) => parte.length > 0);

const substituicaoCompleta = (anterior: string, atual: string): TrechoDiferenca[] =>
    [{ tipo: "removido", texto: anterior }, { tipo: "igual", texto: "\n" }, { tipo: "incluido", texto: atual }];

export const diferencaPalavras = (anterior: string, atual: string): TrechoDiferenca[] => {
    const a = dividir(anterior);
    const b = dividir(atual);
    if (a.length * b.length > LIMITE_CELULAS) {
        return substituicaoCompleta(anterior, atual);
    }

    const tabela: Uint16Array[] = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
            tabela[i][j] = a[i] === b[j] ? tabela[i + 1][j + 1] + 1 : Math.max(tabela[i + 1][j], tabela[i][j + 1]);
        }
    }

    const operacoes: TrechoDiferenca[] = [];
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { operacoes.push({ tipo: "igual", texto: a[i] }); i++; j++; }
        else if (tabela[i + 1][j] >= tabela[i][j + 1]) { operacoes.push({ tipo: "removido", texto: a[i] }); i++; }
        else { operacoes.push({ tipo: "incluido", texto: b[j] }); j++; }
    }
    while (i < a.length) operacoes.push({ tipo: "removido", texto: a[i++] });
    while (j < b.length) operacoes.push({ tipo: "incluido", texto: b[j++] });

    const comum = operacoes.filter((o) => o.tipo === "igual" && o.texto.trim()).reduce((total, o) => total + o.texto.length, 0);
    if (comum < Math.max(anterior.length, atual.length) * PROPORCAO_MINIMA_COMUM) {
        return substituicaoCompleta(anterior, atual);
    }

    const trechos: TrechoDiferenca[] = [];
    let removido = "";
    let incluido = "";
    let espacoPendente = "";
    const adicionar = (tipo: TrechoDiferenca["tipo"], texto: string) => {
        if (!texto) return;
        const ultimo = trechos[trechos.length - 1];
        if (ultimo?.tipo === tipo) ultimo.texto += texto;
        else trechos.push({ tipo, texto });
    };
    const descarregar = () => {
        adicionar("removido", removido);
        if (removido && incluido) adicionar("igual", " ");
        adicionar("incluido", incluido);
        removido = "";
        incluido = "";
    };

    operacoes.forEach((o, indice) => {
        const emMudanca = removido !== "" || incluido !== "";
        if (o.tipo === "igual" && !o.texto.trim() && emMudanca && operacoes[indice + 1] && operacoes[indice + 1].tipo !== "igual") {
            espacoPendente += o.texto;
            return;
        }
        if (o.tipo === "igual") {
            descarregar();
            adicionar("igual", espacoPendente + o.texto);
            espacoPendente = "";
            return;
        }
        if (espacoPendente) {
            if (removido) removido += espacoPendente;
            if (incluido) incluido += espacoPendente;
            espacoPendente = "";
        }
        if (o.tipo === "removido") removido += o.texto;
        else incluido += o.texto;
    });
    descarregar();
    adicionar("igual", espacoPendente);
    return trechos;
};

export const compararSbar = (anterior: Sbar, atual: Sbar): MudancaCampo[] => {
    const antes = montarPayloadSbar(anterior, 0);
    const depois = montarPayloadSbar(atual, 0);
    return ORDEM.flatMap((campo) => {
        const valorAnterior = antes[campo];
        const valorAtual = depois[campo];
        if (valorAnterior === valorAtual) return [];
        const tipo: TipoMudanca = !valorAnterior ? "incluido" : !valorAtual ? "removido" : "alterado";
        return [{
            campo,
            rotulo: ROTULOS[campo],
            tipo,
            anterior: valorAnterior,
            atual: valorAtual,
            trechos: tipo === "alterado" ? diferencaPalavras(valorAnterior, valorAtual) : [],
        }];
    });
};
