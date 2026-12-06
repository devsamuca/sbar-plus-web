export type StatusSaude = "saudavel" | "degradado" | "indisponivel";

export type SaudeResponse = {
    status: StatusSaude;
    verificacoes: Record<string, string>;
};
