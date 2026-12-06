const RobotHello = "/gif/Bobot-Hello.gif";
const Stars = "/icons/estrelas-de-natal.png";
const Chat = "/icons/comente.png";
import { useAuthStore } from "../../app/store/useAuthStore";

export type MenuAuroraProps = {
    aberto: boolean;
    setAberto: (aberto: boolean) => void;
    oculto: boolean;
    aoAbrirAnalise: () => void;
    aoAbrirChat: () => void;
};

const classeOpcao = "bg-138CBD text-white max-w-72 text-start py-2 px-4 rounded-3xl shadow-lg text-sm hover:scale-102 transition-all duration-500 ease-in-out cursor-pointer flex gap-1 items-center";

const MenuAurora = ({ aberto, setAberto, oculto, aoAbrirAnalise, aoAbrirChat }: MenuAuroraProps) => {
    const auroraAccess = useAuthStore((state) => state.auroraAccess);

    return (
    <div
        className={`fixed bottom-10 right-10 z-50 flex flex-col items-end justify-end gap-3 select-none
            ${!oculto ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none translate-y-10"}`}>
        <section id="menu-aurora"
            className={`transition-all duration-500 ease-in-out flex flex-col justify-end items-end gap-2  ${aberto
                ? "opacity-100 pointer-events-auto translate-y-0"
                : "opacity-0 pointer-events-none translate-y-10"
                }`}>
            <button type="button" className={classeOpcao} tabIndex={aberto ? 0 : -1}
                onClick={() => { aoAbrirAnalise(); setAberto(false); }}>
                <img src={Stars} alt="" loading="lazy" className="h-4" />
                Análise Inteligente
            </button>
            {auroraAccess && (
                <button type="button" className={classeOpcao} tabIndex={aberto ? 0 : -1}
                    onClick={() => { aoAbrirChat(); setAberto(false); }}>
                    <img src={Chat} alt="" loading="lazy" className="h-4" />
                    Chat
                </button>
            )}
        </section>

        <button type="button"
            aria-label="Assistente Aurora"
            aria-expanded={aberto}
            aria-controls="menu-aurora"
            onClick={() => setAberto(!aberto)}
            className="rounded-full cursor-pointer">
            <img
                src={RobotHello}
                alt=""
                className="h-20 hover:scale-110 transition-all duration-500 ease-in-out bg-138CBD p-2 rounded-full"
            />
        </button>
    </div>
    );
};

export default MenuAurora;
