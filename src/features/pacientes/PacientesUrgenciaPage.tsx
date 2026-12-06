import ContadorCaracteres from "../../shared/components/ContadorCaracteres";
import { filtrarEOrdenarAtendimentos } from "./utils/ordenacao";
const PacienteBlueIcon = "/icons/paciente-blue.webp";
import usePageConfig from '../../shared/hooks/usePageConfig';
const Doctorspana = "/images/Doctors-pana.webp";
import { Activity, useEffect, useState } from 'react';
import type { Origem } from '../../api/types/origem';
import SaveButton from '../../shared/components/buttons/SaveButton';
import { API_URL, apiJson, notificarErro } from '../../api/client';
import { gravarStorage, lerStorage } from '../../shared/utils/storage';
import { useOutletContext } from 'react-router-dom';
import PacientesTable from './components/PacientesTable';
import useToastfy from '../../shared/hooks/useToastfy';
import type { HeaderContext } from '../../shared/types/headerContext';
import PageTitle from '../../shared/components/PageTitle';
import EmptyTable from '../../shared/components/EmptyTable';
import type { Atendimento } from '../../api/types/atendimento';
const LoadingGifBlue = "/gif/loading-blue.gif";
import PacientesFilter from './components/PacientesFilter';
const LoadingGif = "/gif/loading.gif";
import type { ObservacaoOrigem, CreateObservacaoOrigemRequest } from '../../api/types/observacao';
const marcaPaginas = "/icons/marca-paginas.png";
const historico = "/icons/historia-white.png";
import PopUpHistoricoObs from '../../shared/components/PopUpHistoricoObs';

const LIMITE_OBSERVACAO = 2000;

const CHAVE_ORIGEM_SELECIONADA = 'OS';

const PacientesUrgenciaPage = () => {
  const [origens, setOrigens] = useState<Origem[]>([]);
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const { toAstError, toAstSuccess, toAstInfo, toAstWarning } = useToastfy();
  const [origemSelecionada, setOrigemSelecionada] = useState(() => lerStorage(CHAVE_ORIGEM_SELECIONADA) || '0');
  const [isShowHistoricoObs, setIsShowHistoricoObs] = useState(false);
  const [pacienteName, setPacienteName] = useState('');
  const [obsOrigem, setObsOrigem] = useState('');
  const [obsSalva, setObsSalva] = useState('');
  const [isSavingObs, setIsSavingObs] = useState(false);
  const outletContext = useOutletContext<HeaderContext>();
  const { iniciarCarregamento, finalizarCarregamento } = outletContext;
  const [orderBy, setOrderBy] = useState('leito');
  usePageConfig("Pacientes Urgência", "paciente-blue.ico");

  const SetOrigemSelecionada = (value: string) => {
    gravarStorage({ [CHAVE_ORIGEM_SELECIONADA]: value });
    setOrigemSelecionada(value);
    setAtendimentos([]);
    setObsOrigem('');
    setObsSalva('');
  }

  const saveObsOrigem = async () => {
    if (obsOrigem.trim() === '') {
      toAstInfo('Digite uma observação.');
      return;
    };
    if (obsOrigem.trim() === obsSalva.trim()) {
      toAstInfo('A observação não foi modificada.');
      return;
    }
    if (obsOrigem.length > LIMITE_OBSERVACAO) {
        toAstWarning(`A observação deve ter no máximo ${LIMITE_OBSERVACAO} caracteres.`);
        return;
    }
    setIsSavingObs(true);
    const resultado = await apiJson(`${API_URL}/observacoes-origem`, {
      method: 'POST',
      body: JSON.stringify({ descricao: obsOrigem, origem: Number(origemSelecionada) } satisfies CreateObservacaoOrigemRequest)
    }, "Erro ao salvar observação da origem. Tente novamente.");
    setIsSavingObs(false);
    if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
    setObsSalva(obsOrigem);
    toAstSuccess("Observação da origem salva com sucesso!");
  }

  const [versaoAtendimentos, setVersaoAtendimentos] = useState(0);
  const [versaoObs, setVersaoObs] = useState(0);

  useEffect(() => {
    if (origemSelecionada === '0') return;
    const controle = new AbortController();
    const carregar = async () => {
      const resultado = await apiJson<ObservacaoOrigem>(`${API_URL}/observacoes-origem/ultima-por-origem?origem=${origemSelecionada}`,
        { signal: controle.signal }, "Erro ao buscar observação da origem. Tente novamente.");
      if (controle.signal.aborted) return;
      if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
      setObsOrigem(resultado.data?.descricao || '');
      setObsSalva(resultado.data?.descricao || '');
    };
    carregar();
    return () => controle.abort();
  }, [origemSelecionada, versaoObs, toAstError]);

  useEffect(() => {
    const controle = new AbortController();
    const carregar = async () => {
      iniciarCarregamento();
      let endpoint = '/atendimentos/por-origem';
      if (origemSelecionada != '0') {
        endpoint += `?origem=${origemSelecionada}`;
      }
      const resultado = await apiJson<Atendimento[]>(`${API_URL}${endpoint}`, { signal: controle.signal },
        "Erro ao buscar atendimentos de urgência. Tente novamente.");
      finalizarCarregamento();
      if (controle.signal.aborted) return;
      if (!resultado.ok) { setAtendimentos([]); notificarErro(resultado, toAstError); return; }
      setAtendimentos(resultado.data ?? []);
    };
    carregar();
    return () => controle.abort();
  }, [origemSelecionada, versaoAtendimentos, iniciarCarregamento, finalizarCarregamento, toAstError]);

  useEffect(() => {
    const controle = new AbortController();
    const carregar = async () => {
      iniciarCarregamento();
      const resultado = await apiJson<Origem[]>(`${API_URL}/origem-atendimento`, { signal: controle.signal }, "Erro ao buscar origens. Tente novamente.");
      finalizarCarregamento();
      if (controle.signal.aborted) return;
      if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
      setOrigens(resultado.data ?? []);
    };
    carregar();
    return () => controle.abort();
  }, [iniciarCarregamento, finalizarCarregamento, toAstError]);

  const filteredAtendimentos = filtrarEOrdenarAtendimentos(atendimentos, pacienteName, orderBy);

  return (
    <>
      <PopUpHistoricoObs isShow={isShowHistoricoObs}
        setIsShow={setIsShowHistoricoObs}
        unidade={origemSelecionada}
        endpoint="observacoes-origem/por-origem"
        parametro="origem"
        onDeleteSuccess={() => setVersaoObs((v) => v + 1)} />
      <main className={`w-full max-w-[88rem] mx-auto flex flex-row justify-start items-start px-6 py-8 gap-6
                                max-md:flex-col max-md:items-center max-lg:px-4 max-md:gap-5`}>
        <section className="w-full md:w-72 lg:w-80 shrink-0 max-md:w-full">
          <h1 className="hidden flex-row gap-2 items-center color-4E4E4E text-2xl font-bold p-3 mb-4 max-md:flex">
            <p className="barra"></p>
            <img src={PacienteBlueIcon} alt={`Pacientes`} className="h-7" loading="lazy" />
            Pacientes Urgência
          </h1>
          <div className="flex flex-col w-full max-md:p-0">
            <img src={Doctorspana} alt="Doctors"
              className="h-40 object-contain max-md:hidden" loading="lazy" />

            <div className="flex flex-col gap-4 bg-white p-4 rounded-2xl shadow-lg">
              <div className="flex flex-col gap-1">
                <label htmlFor="unidade"
                  className="color-4E4E4E text-sm font-bold"
                >Origem do Atendimento</label>
                <select
                  name="unidade"
                  id="unidade"
                  value={origemSelecionada}
                  onChange={(e) => {
                    SetOrigemSelecionada(e.target.value);
                  }}
                  className="color-4E4E4E bg-white border-BBBEC0 p-1 px-2  text-sm rounded-md cursor-pointer">
                  <option value="0">Todas</option>
                  {origens.map((origem: Origem) => (
                    <option value={origem.id ?? ""} key={origem.id}>
                      {origem.descricao}
                    </option>
                  ))}
                </select>
              </div>
              <div className={`flex flex-col gap-1 ${isSavingObs || origemSelecionada === '0' ? 'pointer-events-none opacity-50' : ''}`}>
                <label htmlFor="observacoes"
                  className="color-4E4E4E text-sm font-bold">Observações da Origem</label>
                <textarea name="observacoes"
                  id="observacoes"
                  value={obsOrigem}
                  onChange={(e) => setObsOrigem(e.target.value)}
                  disabled={isSavingObs || origemSelecionada === '0'}
                  maxLength={LIMITE_OBSERVACAO}
                  aria-describedby="observacoes-contador"
                  title="Observações da Origem"
                  placeholder="Digite as observações aqui..."
                  className="placeholder:text-sm placeholder:text-gray-300 p-2 border-BBBEC0 px-2  
                                color-4E4E4E bg-white text-sm h-40 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed rounded-md"
                  rows={5} />
                <ContadorCaracteres id="observacoes-contador" atual={obsOrigem.length} maximo={LIMITE_OBSERVACAO} />
              </div>
              <div className="flex flex-row justify-between">
                <button type="button"
                  className="bg-138CBD text-white py-1 px-3 text-sm cursor-pointer flex gap-1 items-center
                            transition duration-100 ease-in-out hover:scale-102 disabled:cursor-not-allowed rounded-md"
                  onClick={() => setIsShowHistoricoObs(true)}
                  disabled={origemSelecionada === '0' || isSavingObs}>
                  Histórico
                  <img src={historico} alt="Histórico" className="h-3" loading="lazy" />
                </button>
                <SaveButton
                  onClick={() => saveObsOrigem()}
                  isdisabled={isSavingObs || origemSelecionada === '0' || obsOrigem.trim() === obsSalva.trim()}
                  text={
                    isSavingObs ? (
                      <img src={LoadingGif} alt='Loading...' className="loading h-4" loading="lazy" />
                    ) : (
                      <>
                        Salvar
                        <img src={marcaPaginas} alt="Marcar Páginas" className="h-3" loading="lazy" />
                      </>
                    )
                  }
                />
              </div>
            </div>
          </div>
        </section>
        <section className="flex-1 w-full min-w-0 max-md:w-full">
          <div>
            <hgroup className="flex flex-row gap-2 items-center max-md:hidden">
              <PageTitle title="Pacientes de Urgência" path={PacienteBlueIcon} />
            </hgroup>

            <div className="bg-white p-6 rounded-2xl shadow-lg max-md:p-3">
              <PacientesFilter
                pacienteName={pacienteName}
                setPacienteName={setPacienteName}
                orderBy={orderBy}
                setOrderBy={setOrderBy}
                atendimentos={atendimentos}
                getAtendimentos={() => setVersaoAtendimentos((v) => v + 1)} 
                unidadeId={origemSelecionada}
                type='origem' />

              <div className="flex justify-center items-center flex-col gap-1">
                <Activity mode={outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                  <img src={LoadingGifBlue} alt='Loading...'
                    className="h-50" />
                </Activity>

                <Activity mode={filteredAtendimentos.length === 0 && !outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                  <EmptyTable message="Nenhum Paciente encontrado!" />
                </Activity>
                <Activity mode={filteredAtendimentos.length > 0 &&
                  !outletContext.isHeaderLoading ? 'visible' : 'hidden'}>
                  <>
                    <p className='text-sm color-4E4E4E w-full text-left'>Total de pacientes: {filteredAtendimentos.length}</p>
                    <div className="w-full rounded-xl overflow-hidden border border-BBBEC0">
                      <table className="w-full border-collapse ">
                        <thead className="sticky" >
                          <tr className="bg-138CBD text-white text-left">
                            <th className="py-1.5 px-4 text-sm">Atendimento</th>
                            <th className="py-1.5 px-4 text-sm">Nome</th>
                            <th className="py-1.5 px-4 text-sm text-center">Escore</th>
                            <th className="py-1.5 px-4 text-sm max-xl:hidden">Data</th>
                            <th className="py-1.5 px-4 text-sm max-lg:hidden text-center">Status</th>
                            <th className="py-1.5 px-4 text-sm max-lg:hidden text-center">Atualizado</th>
                            <th className="py-1.5 px-4 text-sm hidden max-lg:block">Mais</th>
                          </tr>
                        </thead>
                        <tbody>
                          <PacientesTable filteredAtendimentos={filteredAtendimentos} tipo='origem' />
                        </tbody>
                      </table>
                    </div>
                  </>
                </Activity>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default PacientesUrgenciaPage