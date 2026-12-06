import type { Usuario } from "./usuario";

export type PassagemPlantao = {
    id: number;
    atendimento: number;
    sbar: number | null;
    entreguePor: Usuario | null;
    recebidoPor: Usuario;
    dataRecebimento: string;
    inicioPlantao: string;
    fimPlantao: string;
    observacao: string | null;
};

export type CreatePassagemPlantaoRequest = {
    atendimento: number;
    observacao: string | null;
};
