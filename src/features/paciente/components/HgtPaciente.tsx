import { Activity, useState } from "react";
import type { CampoHgt, ErrosHgt, FormularioHgt } from "../types/hgt";
import InputNumerico from "../../../shared/components/InputNumerico";
import ModalConfirmacao from "../../../shared/components/ModalConfirmacao";
import { useAuthStore } from "../../../app/store/useAuthStore";
import { dataIsoLocal, formatarData, formatarHora } from "../../../shared/utils/datas";
import { validarValorHgt } from "../utils/hgt";
import type { ColetaHgt } from "../../../api/types/coletaHgt"

export type HgtPacienteProps = {
    formulario: FormularioHgt
    setFormulario: (formulario: FormularioHgt) => void
    erros: ErrosHgt
    setErros: (erros: ErrosHgt) => void
    coletas: ColetaHgt[]
    isLoadingColetas: boolean
    atendimento: number | undefined
    onSalvar: () => void
    onExcluir: (id: number) => void
    isSaving: boolean
    isDeleting: boolean
    alterado: boolean
    aoAbrirCurva: () => void
}
const gotaDeSangue = "/icons/gota-de-sangue-azul.png";
const marcapagina = "/icons/marca-paginas.png";
const lixeira = "/icons/lixeira.png";
const analiseDeDados = "/icons/analise-de-dados-blue.webp";
const LoadingGifBlue = "/gif/loading-blue.gif";

const classeCampo = (erro?: string) =>
    `border px-2 py-1 w-45 text-sm color-4E4E4E disabled:cursor-not-allowed max-md:w-45 ${erro ? "border-red-500" : "border-BBBEC0"}`;

const HgtPaciente = (props: HgtPacienteProps) => {
    const user = useAuthStore((s) => s.user);
    const [idExclusao, setIdExclusao] = useState<number | null>(null);
    const form = props.formulario;

    const limparErro = (campo: CampoHgt) => {
        if (props.erros[campo]) props.setErros({ ...props.erros, [campo]: undefined });
    };

    const alterarValor = (valor: number | undefined) => {
        props.setErros({ ...props.erros, hgt: valor === undefined ? undefined : validarValorHgt(valor) });
        props.setFormulario({ ...form, hgt: valor });
    };

    const horaColeta = (coleta: HgtPacienteProps["coletas"][number]) =>
        coleta.horaHgt || formatarHora(coleta.dtColeta);

    return (
        <>
            <div className="p-3 bg-white rounded-2xl flex flex-col gap-2 shadow-lg">
                <h2 className="flex flex-row gap-2 items-center color-4E4E4E text-sm font-bold">
                    <img src={gotaDeSangue} alt="" className="h-4" loading="lazy" />
                    <span>Glicemia Capilar (HGT)</span>
                </h2>
                <p className="text-xs text-gray-500">Cada coleta é registrada separadamente pelo botão Salvar deste bloco.</p>
                <hr className="linha" />

                <InputNumerico id="hgt" label="HGT (mg/dL)" value={form.hgt}
                    error={props.erros.hgt}
                    onBlur={() => props.setErros({ ...props.erros, hgt: form.hgt === undefined ? undefined : validarValorHgt(form.hgt) })}
                    onChange={alterarValor} />

                <div className="flex flex-col gap-1 items-end color-4E4E4E text-sm">
                    <p className="flex flex-row gap-2 items-center justify-between w-full">
                        <label htmlFor="hgt-data" className="font-bold">Data: </label>
                        <input type="date" id="hgt-data" name="hgt-data"
                            value={form.data}
                            max={dataIsoLocal()}
                            aria-invalid={props.erros.dtColeta ? true : undefined}
                            aria-describedby={props.erros.dtColeta ? "hgt-data-error" : undefined}
                            onChange={(e) => { limparErro("dtColeta"); limparErro("horaHgt"); props.setFormulario({ ...form, data: e.target.value }); }}
                            className={classeCampo(props.erros.dtColeta)} />
                    </p>
                    {props.erros.dtColeta && (
                        <span id="hgt-data-error" role="alert" className="text-xs text-red-600">{props.erros.dtColeta}</span>
                    )}
                </div>

                <div className="flex flex-col gap-1 items-end color-4E4E4E text-sm">
                    <p className="flex flex-row gap-2 items-center justify-between w-full">
                        <label htmlFor="hgt-hora" className="font-bold">Hora: </label>
                        <input type="time" id="hgt-hora" name="hgt-hora"
                            value={form.hora}
                            aria-invalid={props.erros.horaHgt ? true : undefined}
                            aria-describedby={props.erros.horaHgt ? "hgt-hora-error" : undefined}
                            onChange={(e) => { limparErro("horaHgt"); props.setFormulario({ ...form, hora: e.target.value }); }}
                            className={classeCampo(props.erros.horaHgt)} />
                    </p>
                    {props.erros.horaHgt && (
                        <span id="hgt-hora-error" role="alert" className="text-xs text-red-600">{props.erros.horaHgt}</span>
                    )}
                </div>

                <button
                    onClick={props.onSalvar}
                    type="button"
                    id="btn-salvar-hgt"
                    disabled={props.isSaving || !props.atendimento}
                    className="bg-15B46F text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:opacity-50 rounded-md disabled:cursor-not-allowed w-full justify-center mt-1">
                    {props.isSaving ? 'Salvando...' : props.alterado ? 'Salvar *' : 'Salvar'}
                    <img src={marcapagina} alt="" className="h-3" loading="lazy" />
                </button>

                <hr className="linha" />
                <div className="flex flex-row gap-2 items-center justify-between">
                    <h3 className="color-4E4E4E text-sm font-bold">Coletas registradas</h3>
                    <button type="button" id="btn-curva-hgt"
                        onClick={props.aoAbrirCurva}
                        disabled={props.coletas.length === 0}
                        className="bg-white border border-138CBD color-138CBD py-1 px-3 text-sm cursor-pointer flex gap-1.5 items-center
                                transition duration-100 ease-in-out hover:scale-102 hover:bg-E5F3FD disabled:opacity-50 rounded-md disabled:cursor-not-allowed">
                        Ver curva
                        <img src={analiseDeDados} alt="" className="h-3.5" loading="lazy" />
                    </button>
                </div>

                <Activity mode={props.isLoadingColetas || props.isDeleting ? "visible" : "hidden"}>
                    <img src={LoadingGifBlue} alt="Carregando coletas..." className="h-20 self-center" />
                </Activity>
                <Activity mode={!props.isLoadingColetas && !props.isDeleting && props.coletas.length === 0 ? "visible" : "hidden"}>
                    <p className="text-xs text-gray-500 text-center py-2">Nenhuma coleta de HGT registrada.</p>
                </Activity>
                <Activity mode={!props.isLoadingColetas && !props.isDeleting && props.coletas.length > 0 ? "visible" : "hidden"}>
                    <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                        <div className="max-h-64 overflow-y-auto">
                            <table className="w-full border-collapse">
                                <thead className="sticky top-0 z-10">
                                    <tr className="bg-138CBD text-white text-left">
                                        <th className="py-1 px-2 text-xs font-semibold">Data</th>
                                        <th className="py-1 px-2 text-xs font-semibold">Hora</th>
                                        <th className="py-1 px-2 text-xs font-semibold">HGT</th>
                                        <th className="py-1 px-2 text-xs font-semibold">Usuário</th>
                                        <th className="py-1 px-2 text-xs font-semibold text-center">
                                            <span className="sr-only">Excluir</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {props.coletas.map((coleta, index) => {
                                        const podeExcluir = coleta.cdUsuario === user;
                                        return (
                                            <tr key={coleta.cdHgt} className={`color-4E4E4E hover:bg-green-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}`}>
                                                <td className="py-1 px-2 text-xs">{formatarData(coleta.dtColeta)}</td>
                                                <td className="py-1 px-2 text-xs">{horaColeta(coleta)}</td>
                                                <td className="py-1 px-2 text-xs font-bold whitespace-nowrap">{coleta.hgt ?? "-"} mg/dL</td>
                                                <td className="py-1 px-2 text-xs truncate max-w-24" title={coleta.nmUsuario ?? coleta.cdUsuario}>
                                                    {coleta.cdUsuario}
                                                </td>
                                                <td className="py-1 px-2 text-xs text-center">
                                                    <button type="button"
                                                        className={`p-1 rounded-md cursor-pointer disabled:cursor-not-allowed ${podeExcluir ? 'hover:bg-red-300' : ''}`}
                                                        title={podeExcluir ? "Excluir coleta" : "Não é possível excluir a coleta de outro usuário!"}
                                                        aria-label={podeExcluir ? "Excluir coleta" : "Exclusão indisponível: coleta de outro usuário"}
                                                        disabled={props.isDeleting || !podeExcluir}
                                                        onClick={() => setIdExclusao(coleta.cdHgt)}>
                                                        <img src={lixeira} alt="" className={`h-4 ${podeExcluir ? '' : 'invert-50'}`} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </Activity>
            </div>

            <ModalConfirmacao
                aberto={idExclusao !== null}
                titulo="Excluir coleta de HGT"
                texto="Tem certeza que deseja excluir esta coleta de HGT?"
                textoConfirmar="Excluir"
                variante="perigo"
                aoCancelar={() => setIdExclusao(null)}
                aoConfirmar={() => { if (idExclusao !== null) props.onExcluir(idExclusao); setIdExclusao(null); }} />
        </>
    )
}

export default HgtPaciente
