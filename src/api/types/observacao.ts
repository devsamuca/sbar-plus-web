import type { Origem } from "./origem";
import type { UnidadeSemLeitos } from "./unidade";
import type { Usuario } from "./usuario";

export type ObservacaoOrigem = {
    id: number;
    descricao: string;
    origem: Origem;
    data: string;
    usuario: Usuario;
};

export type ObservacaoUnidade = {
    id: number;
    descricao: string;
    unidade: UnidadeSemLeitos;
    data: string;
    usuario: Usuario;
};

export type CreateObservacaoOrigemRequest = {
    descricao: string;
    origem: number;
};

export type CreateObservacaoUnidadeRequest = {
    descricao: string;
    unidade: number;
};
