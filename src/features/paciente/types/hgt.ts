import type { CreateColetaHgtRequest } from "../../../api/types/coletaHgt";

export type FormularioHgt = {
    hgt?: number;
    data: string;
    hora: string;
};

export type CampoHgt = "hgt" | "dtColeta" | "horaHgt";

export type ErrosHgt = Partial<Record<CampoHgt, string>>;

export type RascunhoColetaHgt = Omit<CreateColetaHgtRequest, "hgt"> & { hgt: number | null };
