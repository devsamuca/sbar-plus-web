import { Activity, useState } from "react"
import usePageConfig from "../../shared/hooks/usePageConfig";
import { ToastContainer } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import "./LoginPage.css";
import { API_URL, apiFetch } from "../../api/client";
import { useAuthStore } from "../../app/store/useAuthStore";
const PediatricianAmico = "/images/Pediatrician-amico.webp";
const LoadingGif = "/gif/loading.gif";
import useToastfy from "../../shared/hooks/useToastfy";
import type { LoginRequest, LoginResponse } from "../../api/types/autenticacao";
import type { LocationState } from "./LocationState";
import { lerErroApi } from "../../api/erros";

const LoginPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState<LoginRequest>({ usuario: "", senha: "" });
    const [isLoading, setIsLoading] = useState(false);
    const login = useAuthStore((s) => s.login);
    const { toAstError, toAstSuccess, toAstInfo } = useToastfy();

    const origem = (location.state as LocationState)?.from;
    const destino = origem?.pathname && origem.pathname !== "/login"
        ? `${origem.pathname}${origem.search ?? ""}${origem.hash ?? ""}`
        : "/";

    const handleLogin = async (evento: React.FormEvent<HTMLFormElement>) => {
        evento.preventDefault();
        if (isLoading) return;
        const credenciais: LoginRequest = { usuario: user.usuario.trim(), senha: user.senha.trim() };

        if (!credenciais.usuario || !credenciais.senha) {
            toAstInfo("Por favor, preencha todos os campos.");
            return;
        }

        setIsLoading(true);
        try {
            const response = await apiFetch(`${API_URL}/autenticacao/login`, {
                method: "POST",
                body: JSON.stringify(credenciais)
            });

            if (response.status === 401) {
                toAstError("Credenciais inválidas. Tente novamente.");
                return;
            }

            if (response.status === 500) {
                toAstError("Erro no servidor. Tente novamente mais tarde.");
                return;
            }

            if (response.ok) {
                toAstSuccess("Login realizado com sucesso!");
                const data: LoginResponse = await response.json();
                login(data);
                navigate(destino, { replace: true });
                return;
            }
            const padrao = response.status === 429
                ? "Muitas tentativas de login. Aguarde um momento e tente novamente."
                : "Servidor indisponível, tente novamente mais tarde.";
            toAstError((await lerErroApi(response, padrao)).mensagem);
        } catch {
            toAstError("Erro ao conectar com o servidor. Verifique sua conexão e tente novamente.");
        } finally {
            setUser({ usuario: "", senha: "" });
            setIsLoading(false);
        }
    }

    const onChangeUsername = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUser({ ...user, usuario: e.target.value.toUpperCase() })
    };

    const onChangePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUser({ ...user, senha: e.target.value.toUpperCase() })
    }
    usePageConfig("Login", "logo-symbol-blue.ico");

    return (
        <main className="flex flex-row items-center justify-between min-h-screen ">
            <section className="flex flex-col items-center justify-center gap-8 w-4/12 px-16 max-xl:w-2/5 max-md:w-full">
                <hgroup className="w-full flex justify-center flex-col items-center">
                    <h1 className="text-2xl font-bold color-4E4E4E max-xl:text-2xl text-center">Bem Vindo ao Sbar +</h1>
                    <p className="text-sm color-A7A7A7 max-xl:text-sm text-center">O lugar onde o paciente é prioridade</p>
                </hgroup>
                <form onSubmit={handleLogin} noValidate className="flex flex-col items-center justify-center gap-4 w-90 max-xl:max-w-70">
                    <div className="flex flex-col items-start justify-center w-full">
                        <label htmlFor="username"
                            className="text-sm color-4E4E4E">Usuário</label>
                        <input type="text"
                            name="username"
                            id="username"
                            placeholder="Digite seu usuário"
                            value={user.usuario}
                            autoComplete="username"
                            maxLength={40}
                            className="w-full border color-4E4E4E py-1 px-2 border-D9D9D9 placeholder:text-gray-300 
                                text-sm max-xl:text-sm"
                            onChange={onChangeUsername} />
                    </div>

                    <div className="flex flex-col items-start justify-center w-full">
                        <label htmlFor="password"
                            className="text-sm color-4E4E4E">Senha</label>
                        <input type="password"
                            name="password"
                            id="password"
                            placeholder="Digite sua senha"
                            value={user.senha}
                            autoComplete="current-password"
                            maxLength={70}
                            className="w-full border color-4E4E4E py-1 px-2 border-D9D9D9 placeholder:text-gray-300 
                                text-sm max-xl:text-sm"
                            onChange={onChangePassword} />
                    </div>

                    <button type="submit"
                        className={`text-white text-center py-2 px-4 bg-12779F w-full hover:bg-0B5C6B transition-colors duration-150text-sm max-xl:text-sm font-bold hover:hover-bg-12779F flex items-center justify-center rounded-md ${isLoading ? " opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                        disabled={isLoading}>
                        <Activity mode={isLoading ? "visible" : "hidden"}>
                            <img src={LoadingGif} alt='Loading...' className="loading" loading="lazy" />
                        </Activity>
                        <Activity mode={isLoading ? "hidden" : "visible"}>
                            Entrar
                        </Activity>
                    </button>
                </form>
                <footer className="w-full text-center text-sm color-A7A7A7 mt-8 fixed bottom-1 footer-login">
                    <p>&copy; 2026 Samuel Souza. Todos os direitos reservados.</p>
                </footer>
            </section>
            <section className="w-8/12 flex items-center justify-center p-16 min-h-screen bg-image 
                        rounded-l-2xl max-xl:w-3/5 max-md:hidden">

                <img src={PediatricianAmico}
                    className="img-login object-contain"
                    alt="Pediatrician" />
            </section>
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
        </main>
    )
}

export default LoginPage