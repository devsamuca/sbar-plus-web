import { Link, Outlet, useLocation } from "react-router-dom"
import { Activity, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HeaderContext } from "../../shared/types/headerContext";
import ModalConfirmacao from "../../shared/components/ModalConfirmacao";
import ErrorBoundary from "./ErrorBoundary";
import { ToastContainer } from "react-toastify";
import "./AppHeader.css"
import PopUpLoading from "./PopUpLoading";
import AvisoConexao from "./AvisoConexao";
import { useAuthStore } from "../store/useAuthStore";
import { removerRascunhosDoUsuario } from "../../features/paciente/utils/rascunho";
const acentoCircunflexoBlue = "/icons/acento-circunflexo-blue.png";
const acentoCircunflexo = "/icons/acento-circunflexo.webp";
const casaBlue = "/icons/casa-blue.webp";
const casa = "/icons/casa.webp";
const doUtilizador = "/icons/do-utilizador.webp";
const pacienteBlue = "/icons/paciente-blue.webp";
const paciente = "/icons/paciente.webp";
const perfil = "/icons/perfil.webp";
const sairIcon = "/icons/sair.webp";
const sobre = "/icons/sobre.webp";
const logoBlack = "/icons/logo-black.png";
const instalacaoHospitalar = "/icons/instalacao-hospitalar.webp";
const instalacaoHospitalarBlue = "/icons/instalacao-hospitalar-blue.webp";
const cruz = "/icons/cruz.webp";
const healthcare = "/icons/healthcare.webp";
const sobreBlue = "/icons/sobre-blue.webp";
const alerta = "/icons/alerta.png";

const AppHeader = () => {
    const location = useLocation();

    const logout = useAuthStore((s) => s.logout);
    const user = useAuthStore((s) => s.user);
    const username = useAuthStore((s) => s.username);
    const alteracoesNaoSalvas = useAuthStore((s) => s.alteracoesNaoSalvas);
    const [isConfirmarSaidaVisible, setIsConfirmarSaidaVisible] = useState(false);
    const [isMenuUserVisible, setIsUserMenuVisible] = useState(false);
    const [isPacientesMenuVisible, setIsPacientesMenuVisible] = useState(false);
    const [carregamentos, setCarregamentos] = useState(0);
    const isHeaderLoading = carregamentos > 0;
    const [isLoadingPopUpVisible, setIsLoadingPopUpVisible] = useState(false);
    const iniciarCarregamento = useCallback(() => setCarregamentos((n) => n + 1), []);
    const finalizarCarregamento = useCallback(() => setCarregamentos((n) => Math.max(0, n - 1)), []);
    const outletContext = useMemo<HeaderContext>(() => ({
        iniciarCarregamento,
        finalizarCarregamento,
        isHeaderLoading,
        setIsLoadingPopUpVisible,
        isLoadingPopUpVisible
    }), [iniciarCarregamento, finalizarCarregamento, isHeaderLoading, isLoadingPopUpVisible]);
    const menuPacientesRef = useRef<HTMLDivElement>(null);
    const menuUsuarioRef = useRef<HTMLDivElement>(null);

    const [caminhoAtual, setCaminhoAtual] = useState(location.pathname);
    if (caminhoAtual !== location.pathname) {
        setCaminhoAtual(location.pathname);
        setIsUserMenuVisible(false);
        setIsPacientesMenuVisible(false);
    }

    useEffect(() => {
        if (!isMenuUserVisible && !isPacientesMenuVisible) return;
        const fecharAoClicarFora = (evento: MouseEvent) => {
            const alvo = evento.target as Node;
            if (menuPacientesRef.current && !menuPacientesRef.current.contains(alvo)) setIsPacientesMenuVisible(false);
            if (menuUsuarioRef.current && !menuUsuarioRef.current.contains(alvo)) setIsUserMenuVisible(false);
        };
        const fecharComEsc = (evento: KeyboardEvent) => {
            if (evento.key === "Escape") {
                setIsPacientesMenuVisible(false);
                setIsUserMenuVisible(false);
            }
        };
        document.addEventListener("mousedown", fecharAoClicarFora);
        document.addEventListener("keydown", fecharComEsc);
        return () => {
            document.removeEventListener("mousedown", fecharAoClicarFora);
            document.removeEventListener("keydown", fecharComEsc);
        };
    }, [isMenuUserVisible, isPacientesMenuVisible]);

    const encerrarSessao = () => {
        removerRascunhosDoUsuario(user);
        logout();
    };

    const pacientesAtivo = location.pathname === "/" || location.pathname.startsWith("/pacientes") || location.pathname.startsWith("/plantao");

    const sair = () => {
        setIsUserMenuVisible(false);
        if (alteracoesNaoSalvas) {
            setIsConfirmarSaidaVisible(true);
            return;
        }
        encerrarSessao();
    };

    return (
        <>
            <ModalConfirmacao
                aberto={isConfirmarSaidaVisible}
                titulo="Alterações não salvas"
                texto="Há alterações não salvas no paciente aberto. Se sair agora, elas serão perdidas. Deseja sair mesmo assim?"
                textoCancelar="Continuar editando"
                textoConfirmar="Sair sem salvar"
                variante="perigo"
                aoCancelar={() => setIsConfirmarSaidaVisible(false)}
                aoConfirmar={() => { setIsConfirmarSaidaVisible(false); encerrarSessao(); }} />
            <PopUpLoading isVisible={isLoadingPopUpVisible} setIsVisible={setIsLoadingPopUpVisible} />
            <header className="header  h-14 flex items-center justify-between px-4 shadow">
                <div>
                    <Link to="/"><img src={logoBlack} alt="Sbar+ Logo" className="max-h-10" /></Link>
                </div>

                <div className="flex items-center gap-6 max-lg:gap-1 max-md:hidden">
                    <Link to="/unidades" className={`${location.pathname.includes("/unidades") ? "color-138CBD" : "color-4E4E4E"} flex justify-center items-center gap-1 header-item text-normal max-xl:text-normal active:scale-95 transition-transform`}>
                        <img src={location.pathname.includes("/unidades") ? casaBlue : casa} className="icon" alt="Casa" />
                        Unidades
                    </Link>

                    <Link to="/origens" className={`${location.pathname.includes("/origens") ? "color-138CBD" : "color-4E4E4E"} flex justify-center items-center gap-1 header-item text-normal max-xl:text-normal active:scale-95 transition-transform`}>
                        <img src={location.pathname.includes("/origens") ? instalacaoHospitalarBlue : instalacaoHospitalar} className="icon" alt="Origem" />
                        Origem
                    </Link>

                    <div ref={menuPacientesRef} className={`${pacientesAtivo ? "color-138CBD" : "color-4E4E4E"} flex justify-center items-center gap-1 header-item text-normal max-xl:text-normal`}>
                        <button type="button"
                            aria-haspopup="true"
                            aria-expanded={isPacientesMenuVisible}
                            aria-controls="menu-pacientes"
                            className="flex justify-center items-center gap-1 cursor-pointer"
                            onClick={() => setIsPacientesMenuVisible(!isPacientesMenuVisible)}>
                            <img src={pacientesAtivo ? pacienteBlue : paciente} className="icon" alt="" />
                            Pacientes
                            <img src={pacientesAtivo ? acentoCircunflexoBlue : acentoCircunflexo} alt="" className={`user-arrow ${isPacientesMenuVisible ? 'rotate-180' : ''}`} />
                        </button>

                        <div id="menu-pacientes" className={`absolute top-11 mt-1 bg-white rounded-2xl shadow-lg ${isPacientesMenuVisible ? "flex" : "hidden"} top-10 z-30 flex-col justify-center items-start gap-1 min-w-45`}>

                            <Link to="/"
                                className="px-4 py-2 text-normal color-4E4E4E hover:bg-gray-100 hover:rounded-t-2xl flex justify-start items-center gap-1.5 w-full">
                                <img src={instalacaoHospitalar} alt="Hospital" className="h-4" />
                                Pacientes internados
                            </Link>

                            <Link to="/pacientes/urgencia"
                                className="px-4 py-2 text-normal color-4E4E4E hover:bg-gray-100 flex justify-start items-center gap-1.5 w-full">
                                <img src={cruz} alt="Hospital" className="h-4" />
                                Pacientes Urgência
                            </Link>

                            <Link to="/pacientes/alta"
                                className="px-4 py-2 color-4E4E4E hover:bg-gray-100 flex justify-start items-center gap-1.5 w-full text-normal">
                                <img src={healthcare} alt="Paciente" className="h-4" />
                                Pacientes com alta
                            </Link>

                            <Link to="/plantao"
                                className="px-4 py-2 color-4E4E4E hover:bg-gray-100 hover:rounded-b-2xl flex justify-start items-center gap-1.5 w-full text-normal border-t border-gray-200">
                                <img src={alerta} alt="" className="h-4" />
                                Pendências do plantão
                            </Link>
                        </div>
                    </div>

                    <Link to="/sobre"
                        className={`${location.pathname.includes("/sobre") ? "color-138CBD" : "color-4E4E4E"} flex justify-center items-center gap-1 header-item text-normal max-xl:text-normal active:scale-95 transition-transform`}>
                        <img src={location.pathname.includes("/sobre") ? sobreBlue : sobre} alt="Sobre" className="h-4" />
                        Sobre
                    </Link>
                </div>
                <div ref={menuUsuarioRef}>
                <button type="button" aria-expanded={isMenuUserVisible} aria-haspopup="true" aria-label="Menu do usuário"
                    className="flex items-center gap-2 cursor-pointer" onClick={() => setIsUserMenuVisible(!isMenuUserVisible)}>
                    <img src={doUtilizador} alt="Utilizador" className="user" />
                    <img src={acentoCircunflexo} alt="Seta" className={`user-arrow ${isMenuUserVisible ? 'rotate-180' : ''}`} />
                </button>
                <section className={`absolute flex flex-col justify-center
                         items-start top-12 right-2 bg-white rounded-2xl overflow-hidden z-30 shadow-lg ${isMenuUserVisible ? "block" : "hidden"}`}>

                    <div className="w-full text-normal color-4E4E4E flex justify-start items-center gap-2 py-1 px-6">
                        <img src={perfil}
                            alt="User"
                            className="user-menu" />
                        <div>
                            <p>{username}</p>
                            <p className="text-normal color-A7A7A7">{user}</p>
                        </div>
                    </div>


                    {(<div className="hidden max-md:flex flex-col z-10 justify-center items-start gap-1 w-full">
                        <Link to="/unidades" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={casa} alt="Unidades" className="icon" />
                            Unidades
                        </Link>
                        <Link to="/origens" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={instalacaoHospitalar} alt="Origem" className="icon" />
                            Origem
                        </Link>
                        <Link to="/" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={paciente} alt="Pacientes" className="icon" />
                            Internados
                        </Link>
                        <Link to="/pacientes/alta" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={paciente} alt="Internados" className="icon" />
                            Altas
                        </Link>
                        <Link to="/pacientes/urgencia" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={paciente} alt="Internados" className="icon" />
                            Urgência
                        </Link>
                        <Link to="/plantao" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={alerta} alt="" className="icon" />
                            Pendências
                        </Link>
                        <Link to="/sobre" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal"
                            onClick={() => { setIsUserMenuVisible(false) }}>
                            <img src={sobre} alt="Sobre" className="icon" />
                            Sobre
                        </Link>
                    </div>)}

                    <button type="button" className="flex justify-start items-center gap-2 color-4E4E4E cursor-pointer py-1 px-6 w-full hover:bg-gray-100 text-normal rounded-b-2xl border-t border-gray-400 text-left"
                        onClick={sair}>
                        <img src={sairIcon} alt="" className="icon" />
                        Sair
                    </button>
                </section>
                </div>
            </header>
            <AvisoConexao />

            <Activity mode={isHeaderLoading ? "visible" : "hidden"}>
                <div className="loading-header"></div>
            </Activity>
            <Activity mode={isHeaderLoading ? "hidden" : "visible"}>
                <div className="static-header"></div>
            </Activity>
            <ErrorBoundary key={location.pathname}>
                <Outlet context={outletContext} />
            </ErrorBoundary>

            <footer className="bottom-0 bg-0D516C text-white text-center py-4 text-xs">
                <p>&copy; 2026 ISCAL. Todos os direitos reservados. By Samuel Souza</p>
            </footer>
            <ToastContainer
                position="bottom-right"
                autoClose={2500}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                pauseOnFocusLoss={false}
                pauseOnHover={false}
                rtl={false}
                theme="light"
            />
        </>
    )
}

export default AppHeader