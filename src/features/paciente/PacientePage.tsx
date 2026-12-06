import { Link, useBlocker, useOutletContext, useParams } from "react-router-dom"
import { useCallback, useEffect, useRef, useState } from "react";
import type { HeaderContext } from "../../shared/types/headerContext";
import PacienteData from "./components/PacienteData";
import type { Sbar, SbarResumo } from "../../api/types/sbar";
import type { SinaisVitais } from "../../api/types/sinaisVitais";
import usePageConfig from "../../shared/hooks/usePageConfig";
import AvaliacaoClinica from "./components/AvaliacaoClinica";
import SituacaoPaciente from "./components/sbar/SituacaoPaciente";
import BackgroundPaciente from "./components/sbar/BackgroundPaciente";
import AvaliacaoPaciente from "./components/sbar/AvaliacaoPaciente";
import RecomendacoesPaciente from "./components/sbar/RecomendacoesPaciente";
import EliminacoesPaciente from "./components/sbar/EliminacoesPaciente";
import AdicionaisPaciente from "./components/sbar/AdicionaisPaciente";
import { API_URL, abrirPdf, apiJson, notificarErro } from "../../api/client";
import { useAuthStore } from "../../app/store/useAuthStore";
import PopUpHistoricoPaciente from "./components/PopUpHistoricoPaciente";
const PacienteBlueIcon = "/icons/paciente-blue.webp";
import useToastfy from "../../shared/hooks/useToastfy";
import PopUpAI from "../aurora/PopUpAI";
import type { Atendimento } from "../../api/types/atendimento";
import { montarPayloadSbar, possuiErros, validarSbar } from "./utils/sbar";
import type { ErrosSbar } from "./types/sbar";
import { validarSinaisVitais } from "./utils/sinaisVitais";
import type { ErrosSinaisVitais } from "./types/sinaisVitais";
import useChatAurora from "../aurora/useChatAurora";
import ChatAurora from "../aurora/ChatAurora";
import ModalConfirmacao from "../../shared/components/ModalConfirmacao";
import MenuAurora from "../aurora/MenuAurora";
import AcoesPaciente from "./components/AcoesPaciente";
import { assinaturaSbar, assinaturaSinaisVitais, focarPrimeiroErro, montarPayloadSinaisVitais } from "./utils/paciente";
import type { Bloco } from "./types/bloco";
import HgtPaciente from "./components/HgtPaciente";
import PopUpEvolucao from "./components/PopUpEvolucao";
import RecebimentoPlantao from "../plantao/components/RecebimentoPlantao";
import { buscarPassagensDoAtendimento, doPlantaoAtual } from "../plantao/utils/passagemPlantao";
import type { PassagemPlantao } from "../../api/types/passagemPlantao";
import { lerRascunho, removerRascunho, removerRascunhosExpirados, salvarRascunho } from "./utils/rascunho";
import type { Rascunho } from "./utils/rascunho";
import { formatarDataHora } from "../../shared/utils/datas";
import type { IndicadorEvolucao } from "./components/PopUpEvolucao";
import type { ColetaHgt } from "../../api/types/coletaHgt";
import type { ErrosHgt, FormularioHgt } from "./types/hgt";
import { assinaturaHgt, formularioHgtVazio, montarPayloadHgt, validarHgt } from "./utils/hgt";

const FALHA_CONEXAO = "Não foi possível se conectar ao servidor. Nada foi confirmado como salvo.";

const PacientePage = () => {
    const { id } = useParams();
    const idValido = !!id && /^\d+$/.test(id);
    const outletContext = useOutletContext<HeaderContext>();
    const { iniciarCarregamento, finalizarCarregamento, setIsLoadingPopUpVisible } = outletContext;
    const [atendimento, setAtendimento] = useState<Atendimento | null>(null);
    const [naoEncontrado, setNaoEncontrado] = useState(!idValido);
    const [sbar, setSbar] = useState<Sbar>({} as Sbar);
    const [sbarSalvo, setSbarSalvo] = useState(assinaturaSbar({} as Sbar));
    const [sinaisVitais, setSinaisVitais] = useState<SinaisVitais>({} as SinaisVitais);
    const [sinaisVitaisSalvos, setSinaisVitaisSalvos] = useState(assinaturaSinaisVitais({} as SinaisVitais));
    const [isSaving, setIsSaving] = useState(false);
    const salvandoRef = useRef(false);
    const [blocosParaSalvar, setBlocosParaSalvar] = useState<Bloco[]>([]);
    const [errosSbar, setErrosSbar] = useState<ErrosSbar>({});
    const [errosVitais, setErrosVitais] = useState<ErrosSinaisVitais>({});
    const [formularioHgt, setFormularioHgt] = useState<FormularioHgt>(formularioHgtVazio);
    const [errosHgt, setErrosHgt] = useState<ErrosHgt>({});
    const [coletasHgt, setColetasHgt] = useState<ColetaHgt[]>([]);
    const [isLoadingHgt, setIsLoadingHgt] = useState(false);
    const [isDeletingHgt, setIsDeletingHgt] = useState(false);
    const setAlteracoesNaoSalvas = useAuthStore((s) => s.setAlteracoesNaoSalvas);
    const [historico, setHistorico] = useState<SbarResumo[]>([]);
    const [isShowHistorico, setIsShowHistorico] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const { toAstError, toAstSuccess, toAstWarning, toAstInfo } = useToastfy();
    const [isShowAI, setIsShowAnalisis] = useState(false);
    const [isShowAurora, setIsShowAurora] = useState<boolean>(false);
    const [isShowChat, setIsShowChat] = useState(false);
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [evolucaoAberta, setEvolucaoAberta] = useState(false);
    const [indicadorEvolucao, setIndicadorEvolucao] = useState<IndicadorEvolucao>("escore");
    const [registrosSinaisVitais, setRegistrosSinaisVitais] = useState<SinaisVitais[]>([]);
    const [isLoadingRegistros, setIsLoadingRegistros] = useState(false);
    const [isDeletingSinaisVitais, setIsDeletingSinaisVitais] = useState(false);
    const atendimentoId = idValido && id ? id : '';
    const auroraAccess = useAuthStore((s) => s.auroraAccess);
    const usuario = useAuthStore((s) => s.user);
    const [rascunhoPendente, setRascunhoPendente] = useState<Rascunho | null>(null);
    const [rascunhoVerificado, setRascunhoVerificado] = useState(false);
    const [passagensPlantao, setPassagensPlantao] = useState<PassagemPlantao[] | null>(null);
    const [versaoPassagens, setVersaoPassagens] = useState(0);
    const chat = useChatAurora(atendimentoId, atendimento?.paciente?.nome, isShowChat && auroraAccess, auroraAccess && atendimento !== null);
    const { resetarChat } = chat;

    const sbarAlterado = assinaturaSbar(sbar) !== sbarSalvo;
    const sinaisVitaisAlterados = assinaturaSinaisVitais(sinaisVitais) !== sinaisVitaisSalvos;
    const hgtAlterado = assinaturaHgt(formularioHgt) !== assinaturaHgt(formularioHgtVazio());
    const possuiAlteracoes = sbarAlterado || sinaisVitaisAlterados || hgtAlterado;
    const descricaoAlteracoes = [sinaisVitaisAlterados ? "sinais vitais" : null, hgtAlterado ? "HGT" : null, sbarAlterado ? "SBAR" : null]
        .filter(Boolean).join(" e ");

    usePageConfig(atendimento?.paciente?.nome || 'Paciente', 'paciente-blue.ico');

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        possuiAlteracoes && !salvandoRef.current
        && currentLocation.pathname !== nextLocation.pathname
        && nextLocation.pathname !== "/login");

    useEffect(() => {
        setAlteracoesNaoSalvas(possuiAlteracoes);
        if (!possuiAlteracoes) return;
        const avisar = (evento: BeforeUnloadEvent) => {
            evento.preventDefault();
            evento.returnValue = "";
        };
        window.addEventListener("beforeunload", avisar);
        return () => window.removeEventListener("beforeunload", avisar);
    }, [possuiAlteracoes, setAlteracoesNaoSalvas]);

    useEffect(() => () => setAlteracoesNaoSalvas(false), [setAlteracoesNaoSalvas]);

    const alterarSbar = (novo: Sbar) => {
        setSbar(novo);
        if (!possuiErros(errosSbar)) return;
        const atuais = validarSbar(montarPayloadSbar(novo, 0));
        const restantes: ErrosSbar = {};
        (Object.keys(errosSbar) as (keyof ErrosSbar)[]).forEach((campo) => {
            if (atuais[campo]) restantes[campo] = atuais[campo];
        });
        setErrosSbar(restantes);
    };

    const aplicarSbar = useCallback((dados: Sbar) => {
        setSbar(dados);
        setSbarSalvo(assinaturaSbar(dados));
        setErrosSbar({});
    }, []);

    const aplicarSinaisVitais = useCallback((dados: SinaisVitais) => {
        setSinaisVitais(dados);
        setSinaisVitaisSalvos(assinaturaSinaisVitais(dados));
        setErrosVitais({});
    }, []);

    const [idAtual, setIdAtual] = useState(id);
    if (idAtual !== id) {
        setIdAtual(id);
        setAtendimento(null);
        aplicarSbar({} as Sbar);
        aplicarSinaisVitais({} as SinaisVitais);
        setFormularioHgt(formularioHgtVazio());
        setErrosHgt({});
        setColetasHgt([]);
        setIsLoadingHgt(false);
        setHistorico([]);
        setEvolucaoAberta(false);
        setRegistrosSinaisVitais([]);
        setRascunhoPendente(null);
        setRascunhoVerificado(false);
        setPassagensPlantao(null);
        resetarChat();
        setNaoEncontrado(!idValido);
    }

    const buscarSbar = useCallback((signal?: AbortSignal) =>
        apiJson<Sbar>(`${API_URL}/sbar/ultimo-por-atendimento/${id}`, { signal }, "Erro ao buscar o último SBAR. Tente novamente."), [id]);

    const buscarSinaisVitais = useCallback((signal?: AbortSignal) =>
        apiJson<SinaisVitais>(`${API_URL}/sinais-vitais/ultimo-por-atendimento/${id}`, { signal },
            "Erro ao buscar os sinais vitais. Tente novamente."), [id]);

    const buscarColetasHgt = useCallback((signal?: AbortSignal) =>
        apiJson<ColetaHgt[]>(`${API_URL}/coletas-hgt/por-atendimento/${id}`, { signal },
            "Erro ao buscar as coletas de HGT. Tente novamente."), [id]);

    const recarregarColetasHgt = async () => {
        setIsLoadingHgt(true);
        const resultado = await buscarColetasHgt();
        setIsLoadingHgt(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setColetasHgt(resultado.data ?? []);
    }

    const recarregarSbar = async () => {
        const resultado = await buscarSbar();
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        aplicarSbar(resultado.data ?? {} as Sbar);
    }

    const recarregarSinaisVitais = async () => {
        const resultado = await buscarSinaisVitais();
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        aplicarSinaisVitais(resultado.data ?? {} as SinaisVitais);
    }

    const carregarRegistrosSinaisVitais = async () => {
        setIsLoadingRegistros(true);
        const resultado = await apiJson<SinaisVitais[]>(`${API_URL}/sinais-vitais/por-atendimento/${id}`, {},
            "Erro ao buscar a evolução dos sinais vitais. Tente novamente.");
        setIsLoadingRegistros(false);
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setRegistrosSinaisVitais(resultado.data ?? []);
    }

    const abrirEvolucao = (indicador: IndicadorEvolucao) => {
        setIndicadorEvolucao(indicador);
        setEvolucaoAberta(true);
        carregarRegistrosSinaisVitais();
    }

    const excluirSinaisVitais = async (idRegistro: number) => {
        setIsDeletingSinaisVitais(true);
        const resultado = await apiJson(`${API_URL}/sinais-vitais/${idRegistro}`, { method: 'DELETE' },
            "Erro ao excluir o registro de sinais vitais. Tente novamente.");
        setIsDeletingSinaisVitais(false);
        if (!resultado.ok) {
            notificarErro(resultado, toAstError);
            if (!resultado.naoAutorizado) carregarRegistrosSinaisVitais();
            return;
        }
        setRegistrosSinaisVitais(prev => prev.filter(item => item.cdSinaisVitais !== idRegistro));
        toAstSuccess("Registro de sinais vitais excluído com sucesso!");
        if (sinaisVitais.cdSinaisVitais === idRegistro) {
            if (sinaisVitaisAlterados) toAstInfo("O formulário de sinais vitais tem alterações não salvas e não foi recarregado.");
            else recarregarSinaisVitais();
        }
    }

    const getHistorico = async () => {
        const resultado = await apiJson<SbarResumo[]>(`${API_URL}/sbar/resumo-por-atendimento/${id}`, {},
            "Erro ao buscar o histórico. Tente novamente.");
        if (!resultado.ok) { notificarErro(resultado, toAstError); return; }
        setHistorico(resultado.data ?? []);
    }

    useEffect(() => {
        if (!idValido) return;
        const controle = new AbortController();
        const { signal } = controle;
        const carregar = async () => {
            iniciarCarregamento();
            const resultado = await apiJson<Atendimento>(`${API_URL}/atendimentos/${id}`, { signal },
                "Erro ao buscar o atendimento. Tente novamente.");
            finalizarCarregamento();
            if (signal.aborted) return;
            if (!resultado.ok) {
                if (resultado.status === 404 || resultado.status === 400) setNaoEncontrado(true);
                else notificarErro(resultado, toAstError);
                return;
            }
            if (!resultado.data) {
                setNaoEncontrado(true);
                return;
            }
            setAtendimento(resultado.data);
            setNaoEncontrado(false);

            setIsLoadingHgt(true);
            const [resultadoSbar, resultadoSinais, resultadoHgt] = await Promise.all([
                buscarSbar(signal), buscarSinaisVitais(signal), buscarColetasHgt(signal)]);
            if (signal.aborted) return;
            setIsLoadingHgt(false);
            if (resultadoSbar.ok) aplicarSbar(resultadoSbar.data ?? {} as Sbar);
            else notificarErro(resultadoSbar, toAstError);
            if (resultadoSinais.ok) aplicarSinaisVitais(resultadoSinais.data ?? {} as SinaisVitais);
            else notificarErro(resultadoSinais, toAstError);
            if (resultadoHgt.ok) setColetasHgt(resultadoHgt.data ?? []);
            else notificarErro(resultadoHgt, toAstError);

            removerRascunhosExpirados();
            const rascunho = usuario ? lerRascunho(usuario, String(id)) : null;
            if (rascunho) {
                const sbarServidor = resultadoSbar.ok ? resultadoSbar.data ?? {} as Sbar : null;
                const sinaisServidor = resultadoSinais.ok ? resultadoSinais.data ?? {} as SinaisVitais : null;
                const difereSbar = !!rascunho.sbar && (!sbarServidor || assinaturaSbar(rascunho.sbar) !== assinaturaSbar(sbarServidor));
                const difereSinais = !!rascunho.sinaisVitais
                    && (!sinaisServidor || assinaturaSinaisVitais(rascunho.sinaisVitais) !== assinaturaSinaisVitais(sinaisServidor));
                if (difereSbar || difereSinais) setRascunhoPendente(rascunho);
                else removerRascunho(usuario, String(id));
            }
            setRascunhoVerificado(true);
        };
        carregar();
        return () => controle.abort();
    }, [id, idValido, usuario, buscarSbar, buscarSinaisVitais, buscarColetasHgt, aplicarSbar, aplicarSinaisVitais, iniciarCarregamento, finalizarCarregamento, toAstError]);

    useEffect(() => {
        if (!rascunhoVerificado || rascunhoPendente || !idValido || !id || !usuario) return;
        const temporizador = window.setTimeout(() => {
            if (!sbarAlterado && !sinaisVitaisAlterados) {
                removerRascunho(usuario, id);
                return;
            }
            salvarRascunho(usuario, id, {
                sbar: sbarAlterado ? sbar : undefined,
                sinaisVitais: sinaisVitaisAlterados ? sinaisVitais : undefined,
            });
        }, 800);
        return () => window.clearTimeout(temporizador);
    }, [rascunhoVerificado, rascunhoPendente, idValido, id, usuario, sbar, sinaisVitais, sbarAlterado, sinaisVitaisAlterados]);

    useEffect(() => {
        if (!idValido || !id) return;
        const controle = new AbortController();
        const carregar = async () => {
            const resultado = await buscarPassagensDoAtendimento(id, controle.signal);
            if (controle.signal.aborted) return;
            if (!resultado.ok) { notificarErro(resultado, toAstError); setPassagensPlantao([]); return; }
            const agora = Date.now();
            setPassagensPlantao((resultado.data ?? []).filter((p) => doPlantaoAtual(p, agora)));
        };
        carregar();
        return () => controle.abort();
    }, [id, idValido, versaoPassagens, toAstError]);

    const restaurarRascunho = () => {
        if (!rascunhoPendente) return;
        if (rascunhoPendente.sbar) setSbar(rascunhoPendente.sbar);
        if (rascunhoPendente.sinaisVitais) setSinaisVitais(rascunhoPendente.sinaisVitais);
        setRascunhoPendente(null);
        toAstInfo("Rascunho restaurado. Revise os campos e salve.");
    };

    const descartarRascunho = () => {
        if (usuario && id) removerRascunho(usuario, id);
        setRascunhoPendente(null);
    };

    const partesRascunho = rascunhoPendente
        ? [rascunhoPendente.sbar ? "SBAR" : null, rascunhoPendente.sinaisVitais ? "sinais vitais" : null].filter(Boolean).join(" e ")
        : "";
    const posteriorAoRascunho = (data: string | undefined) =>
        !!rascunhoPendente && !!data && new Date(data).getTime() > new Date(rascunhoPendente.salvoEm).getTime();
    const rascunhoDesatualizado = !!rascunhoPendente && (
        (!!rascunhoPendente.sbar && posteriorAoRascunho(sbar?.dataRegistro))
        || (!!rascunhoPendente.sinaisVitais && posteriorAoRascunho(sinaisVitais?.dtRegistro)));

    const iniciarSalvamento = (bloco: Bloco) => {
        if (salvandoRef.current || isSaving) return;

        if (bloco === "sinaisVitais") {
            if (!sinaisVitaisAlterados) {
                toAstInfo("Nenhuma alteração nos sinais vitais para salvar.");
                return;
            }
            const novosErros = validarSinaisVitais(sinaisVitais);
            setErrosVitais(novosErros);
            if (possuiErros(novosErros)) {
                toAstWarning("Corrija os campos destacados em sinais vitais para salvar.");
                focarPrimeiroErro();
                return;
            }
        } else if (bloco === "hgt") {
            if (!hgtAlterado) {
                toAstInfo("Informe o valor do HGT para registrar a coleta.");
                return;
            }
            const novosErros = validarHgt(formularioHgt);
            setErrosHgt(novosErros);
            if (possuiErros(novosErros)) {
                toAstWarning("Corrija os campos destacados em HGT para salvar.");
                focarPrimeiroErro();
                return;
            }
        } else {
            if (!sbarAlterado) {
                toAstInfo("Nenhuma alteração no SBAR para salvar.");
                return;
            }
            const novosErros = validarSbar(montarPayloadSbar(sbar, Number(atendimento?.id ?? 0)));
            setErrosSbar(novosErros);
            if (possuiErros(novosErros)) {
                toAstWarning(novosErros.geral ?? "Corrija os campos destacados em SBAR para salvar.");
                focarPrimeiroErro();
                return;
            }
        }

        setBlocosParaSalvar([bloco]);
    }

    const enviar = (url: string, corpo: unknown, padrao: string) =>
        apiJson(url, { method: 'POST', body: JSON.stringify(corpo) }, padrao);

    const executarSalvamento = async () => {
        if (salvandoRef.current) return;
        const blocos = blocosParaSalvar;
        salvandoRef.current = true;
        setIsSaving(true);
        setIsLoadingPopUpVisible(true);
        const salvos: string[] = [];
        const falhas: string[] = [];
        let sessaoExpirada = false;
        let interromper = false;
        const atendimentoNumero = Number(atendimento?.id ?? 0);

        const salvarBloco = async (rotulo: string, url: string, corpo: unknown, padrao: string,
            aoSalvar: () => void, aoFalhar: (campos: Record<string, string>) => void) => {
            if (interromper) return;
            const resultado = await enviar(url, corpo, padrao);
            if (resultado.ok) { aoSalvar(); salvos.push(rotulo); return; }
            interromper = !!resultado.naoAutorizado || resultado.status === 0;
            if (resultado.naoAutorizado) { sessaoExpirada = true; return; }
            if (resultado.status === 0) { falhas.push(FALHA_CONEXAO); return; }
            aoFalhar(resultado.erro.campos);
            falhas.push(`${rotulo}: ${resultado.erro.mensagem}`);
        };

        if (blocos.includes("sinaisVitais")) {
            await salvarBloco("Sinais vitais", `${API_URL}/sinais-vitais`,
                montarPayloadSinaisVitais(sinaisVitais, atendimentoNumero),
                "Erro ao salvar os sinais vitais. Tente novamente.",
                () => setSinaisVitaisSalvos(assinaturaSinaisVitais(sinaisVitais)),
                (campos) => setErrosVitais(campos));
        }
        if (blocos.includes("hgt")) {
            await salvarBloco("HGT", `${API_URL}/coletas-hgt`,
                montarPayloadHgt(formularioHgt, atendimentoNumero, atendimento?.origem?.descricao),
                "Erro ao salvar a coleta de HGT. Tente novamente.",
                () => { setFormularioHgt(formularioHgtVazio()); setErrosHgt({}); },
                (campos) => setErrosHgt(campos));
        }
        if (blocos.includes("sbar")) {
            await salvarBloco("SBAR", `${API_URL}/sbar`,
                montarPayloadSbar(sbar, atendimentoNumero),
                "Erro ao salvar o SBAR. Tente novamente.",
                () => setSbarSalvo(assinaturaSbar(sbar)),
                (campos) => setErrosSbar(campos));
        }

        salvandoRef.current = false;
        setIsSaving(false);
        setBlocosParaSalvar([]);
        setIsLoadingPopUpVisible(false);
        if (sessaoExpirada) return;

        if (salvos.length > 0) toAstSuccess(`${salvos.join(" e ")} salvo(s) com sucesso!`);
        if (falhas.length > 0) {
            toAstError(falhas.join(" | "));
            focarPrimeiroErro();
        }
        if (salvos.includes("SBAR")) {
            recarregarSbar();
            getHistorico();
        }
        if (salvos.includes("Sinais vitais")) {
            recarregarSinaisVitais();
        }
        if (salvos.includes("HGT")) {
            recarregarColetasHgt();
        }
    }

    const excluirColetaHgt = async (idColeta: number) => {
        setIsDeletingHgt(true);
        const resultado = await apiJson(`${API_URL}/coletas-hgt/${idColeta}`, { method: 'DELETE' },
            "Erro ao excluir a coleta de HGT. Tente novamente.");
        setIsDeletingHgt(false);
        if (resultado.ok) {
            setColetasHgt(prev => prev.filter(item => item.cdHgt !== idColeta));
            toAstSuccess("Coleta de HGT excluída com sucesso!");
        } else {
            notificarErro(resultado, toAstError);
            if (resultado.naoAutorizado) return;
        }
        recarregarColetasHgt();
    }

    const deleteHistorico = async (idRegistro: number) => {
        setIsDeleting(true);
        const resultado = await apiJson(`${API_URL}/sbar/${idRegistro}`, { method: 'DELETE' },
            "Erro ao deletar registro. Tente novamente.");
        setIsDeleting(false);
        if (resultado.ok) {
            setHistorico(prev => prev.filter(item => item.id !== idRegistro));
            toAstSuccess("Registro deletado com sucesso!");
            if (sbarAlterado) {
                toAstInfo("O formulário tem alterações não salvas e não foi recarregado.");
            } else {
                recarregarSbar();
            }
        } else {
            notificarErro(resultado, toAstError);
            if (resultado.naoAutorizado) return;
        }
        getHistorico();
    }

    const handlePrint = async () => {
        setIsLoadingReport(true);
        const resultado = await abrirPdf(`${API_URL}/relatorios/sbar/paciente/${id}`, "Erro ao gerar relatório. Tente novamente.",
            `sbar-paciente-${id}.pdf`);
        if (!resultado.ok) notificarErro(resultado, toAstError);
        setIsLoadingReport(false);
    };

    if (naoEncontrado) {
        return (
            <main className="w-full flex flex-col justify-center items-center px-6 py-16 gap-4">
                <div role="alert" className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center gap-3 max-w-md text-center">
                    <h1 className="text-lg font-bold color-4E4E4E">Atendimento não encontrado</h1>
                    <p className="text-sm color-4E4E4E">
                        {idValido
                            ? `Não existe atendimento com o número ${id}.`
                            : `"${id ?? ""}" não é um número de atendimento válido.`}
                    </p>
                    <Link to="/" className="bg-138CBD text-white py-1 px-4 text-sm rounded-md">Voltar para pacientes</Link>
                </div>
            </main>
        );
    }

    const rotulosBlocos: Record<Bloco, string> = { sbar: "SBAR", sinaisVitais: "Sinais vitais e dispositivos", hgt: "a coleta de HGT" };

    return (
        <>
            <ModalConfirmacao
                aberto={blocker.state === "blocked"}
                titulo="Alterações não salvas"
                texto={`Há alterações não salvas em ${descricaoAlteracoes}. Deseja sair mesmo assim?`}
                textoCancelar="Continuar editando"
                textoConfirmar="Sair sem salvar"
                variante="perigo"
                aoCancelar={() => blocker.reset?.()}
                aoConfirmar={() => blocker.proceed?.()} />

            <ModalConfirmacao
                aberto={blocosParaSalvar.length > 0}
                titulo="Confirmar salvamento"
                texto={`Deseja salvar ${blocosParaSalvar.map((bloco) => rotulosBlocos[bloco]).join(" e ")}?`}
                textoConfirmar="Confirmar"
                textoOcupado="Salvando..."
                variante="sucesso"
                focoInicial="confirmar"
                ocupado={isSaving}
                aoCancelar={() => setBlocosParaSalvar([])}
                aoConfirmar={executarSalvamento} />

            <MenuAurora aberto={isShowAurora} setAberto={setIsShowAurora} oculto={isShowAI}
                aoAbrirAnalise={() => setIsShowAnalisis(true)} aoAbrirChat={() => setIsShowChat(true)} />

            <PopUpAI isShow={isShowAI} setIsShow={setIsShowAnalisis} atendimento={atendimentoId}
                possuiSbar={!!sbar?.id} versaoSbar={sbarSalvo} />

            <ChatAurora aberto={isShowChat && auroraAccess} aoFechar={() => setIsShowChat(false)} chat={chat} />

            <PopUpEvolucao
                aberto={evolucaoAberta}
                aoFechar={() => setEvolucaoAberta(false)}
                indicadorInicial={indicadorEvolucao}
                registros={registrosSinaisVitais}
                coletasHgt={coletasHgt}
                carregando={isLoadingRegistros}
                excluindo={isDeletingSinaisVitais}
                aoExcluir={excluirSinaisVitais} />

            <PopUpHistoricoPaciente
                historico={historico}
                isShow={isShowHistorico}
                setIsShow={setIsShowHistorico}
                isDeleting={isDeleting}
                deleteHistorico={deleteHistorico} />
            <main className={`w-full flex flex-col justify-start items-center px-6 py-8 gap-6 max-lg:px-4`}>
                <section className="w-full">
                    <section className="flex items-center justify-between gap-5 flex-row flex-wrap p-3
                        max-lg:justify-start">
                        <h1 className="flex flex-row gap-2 items-center color-4E4E4E text-2xl font-bold">
                            <p className="barra"></p>
                            <img src={PacienteBlueIcon}
                                alt="Avaliação Geral do Paciente"
                                className="h-7"
                                loading="lazy" />
                            Avaliação Geral do Paciente
                        </h1>
                        <AcoesPaciente
                            descricaoAlteracoes={descricaoAlteracoes}
                            aoAbrirHistorico={() => { getHistorico(); setIsShowHistorico(true); }}
                            aoImprimir={handlePrint}
                            isLoadingReport={isLoadingReport}
                            aoSalvarSbar={() => iniciarSalvamento("sbar")}
                            isSaving={isSaving}
                            salvarDesabilitado={isSaving || !atendimento} />
                    </section>

                    {atendimento && !atendimento.dataAlta && (
                        <div className="mx-3 mb-3 px-3 py-2 rounded-xl border border-gray-200 bg-white flex flex-row flex-wrap gap-2 items-center">
                            <span className="text-xs font-bold text-ink">Passagem de plantão:</span>
                            <RecebimentoPlantao atendimento={atendimento.id} nomePaciente={atendimento.paciente?.nome}
                                passagens={passagensPlantao ?? []} carregando={passagensPlantao === null}
                                aoAlterar={() => setVersaoPassagens((v) => v + 1)} />
                        </div>
                    )}

                    {rascunhoPendente && (
                        <div role="status" className="mx-3 mb-3 p-3 rounded-xl border border-amber-300 bg-amber-50 text-sm text-ink flex flex-row flex-wrap gap-3 items-center justify-between">
                            <div className="flex flex-col gap-0.5">
                                <span className="font-bold">Há um rascunho não salvo de {partesRascunho} ({formatarDataHora(rascunhoPendente.salvoEm)}).</span>
                                {rascunhoDesatualizado && (
                                    <span className="text-xs text-warning font-semibold">
                                        Houve um registro salvo depois deste rascunho. Restaurar vai substituir os campos pelo conteúdo do rascunho.
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-row gap-2">
                                <button type="button" onClick={descartarRascunho}
                                    className="text-sm px-3 py-1 rounded-md border border-gray-300 bg-white cursor-pointer hover:bg-gray-100">
                                    Descartar
                                </button>
                                <button type="button" onClick={restaurarRascunho}
                                    className="text-sm px-3 py-1 rounded-md bg-138CBD text-white cursor-pointer hover:opacity-90">
                                    Restaurar
                                </button>
                            </div>
                        </div>
                    )}

                    {errosSbar.geral && (
                        <p role="alert" className="px-3 text-sm text-red-600">{errosSbar.geral}</p>
                    )}

                    <section className={`flex justify-start items-start gap-10 p-3
                            max-md:gap-5
                            max-md:flex-col
                            max-lg:justify-center
                        ${outletContext.isHeaderLoading || isSaving || !atendimento ? 'opacity-50 pointer-events-none' : ''}`}>
                        <aside className="flex flex-col gap-3 w-120
                                    max-md:w-full">
                            <PacienteData atendimento={atendimento} />
                            <AvaliacaoClinica sinaisVitais={sinaisVitais} setSinaisVitais={setSinaisVitais}
                                erros={errosVitais} setErros={setErrosVitais}
                                atendimento={atendimento?.id}
                                onSalvar={() => iniciarSalvamento("sinaisVitais")}
                                isSaving={isSaving}
                                alterado={sinaisVitaisAlterados}
                                aoAbrirEvolucao={() => abrirEvolucao("escore")} />
                            <HgtPaciente formulario={formularioHgt} setFormulario={setFormularioHgt}
                                erros={errosHgt} setErros={setErrosHgt}
                                coletas={coletasHgt}
                                isLoadingColetas={isLoadingHgt}
                                atendimento={atendimento?.id}
                                onSalvar={() => iniciarSalvamento("hgt")}
                                onExcluir={excluirColetaHgt}
                                isSaving={isSaving}
                                isDeleting={isDeletingHgt}
                                alterado={hgtAlterado}
                                aoAbrirCurva={() => abrirEvolucao("hgt")} />
                        </aside>
                        <section className="flex flex-col gap-3
                                w-full">
                            <SituacaoPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                            <BackgroundPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                            <AvaliacaoPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                            <RecomendacoesPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                            <EliminacoesPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                            <AdicionaisPaciente sbar={sbar} setSbar={alterarSbar} errors={errosSbar} />
                        </section>
                    </section>
                </section>
            </main >
        </>
    )
}
export default PacientePage
