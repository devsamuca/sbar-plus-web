import type { CreateSbarRequest } from "../../../api/types/sbar";

export type CampoTextoSbar = Exclude<keyof CreateSbarRequest, "atendimento" | "ambulacao" | "perfilCcih" | "eventosAdversos">;

export type ErrosSbar = Partial<Record<keyof CreateSbarRequest | "geral", string>>;
