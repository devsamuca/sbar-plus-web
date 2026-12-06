export type ColetaHgt = {
    cdHgt: number;
    cdAtendimento: number;
    cdUsuario: string;
    nmUsuario: string | null;
    dsSetor: string | null;
    dtColeta: string;
    horaHgt: string | null;
    hgt: number | null;
    timeInput: string | null;
};

export type CreateColetaHgtRequest = {
    atendimento: number;
    dsSetor: string | null;
    dtColeta: string;
    horaHgt: string | null;
    hgt: number;
    timeInput: string | null;
};
