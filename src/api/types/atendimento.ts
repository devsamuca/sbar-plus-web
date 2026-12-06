import type { Convenio } from "./convenio";
import type { Leito } from "./leito";
import type { MotivoAlta } from "./motivoAlta";
import type { Origem } from "./origem";
import type { Paciente } from "./paciente";
import type { Prestador } from "./prestador";

export type Atendimento = {
    id: number;
    permanencia: number;
    origem: Origem;
    paciente: Paciente;
    prestador: Prestador;
    convenio: Convenio;
    leito: Leito;
    tipo: string;
    dataAtendimento: string;
    dataAltaMedica: string | null;
    dataAlta: string | null;
    motivoAlta: MotivoAlta;
    status: string;
    plantao: boolean | null;
    escore: number | null;
    recebidoNoPlantao: boolean | null;
};
