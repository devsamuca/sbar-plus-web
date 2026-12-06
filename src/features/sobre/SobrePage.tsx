import { useState } from "react";
import Card from "./components/Card"
import PopUpAccess from "./components/PopUpAccess";
import PopUpPacientes from "./components/PopUpPacientes";
import PopUpSeguranca from "./components/PopUpSeguranca";
const SobreIcon = "/icons/sobre-blue.webp";
import usePageConfig from "../../shared/hooks/usePageConfig";
const Mobile = "/images/Mobile login-amico.webp";
const Pacientes = "/images/Hospital bed-amico.webp";
const Seguranca = "/images/Security-amico.webp";

const SobrePage = () => {
    const [visibleAccess, setVisibleAccess] = useState(false);
    const [visiblePacientes, setVisiblePacientes] = useState(false);
    const [visibleSeguranca, setVisibleSeguranca] = useState(false);
    usePageConfig("Sobre", "sobre-blue.ico");

    return (
        <>

            <PopUpAccess visible={visibleAccess} setVisibility={setVisibleAccess} />
            <PopUpPacientes visible={visiblePacientes} setVisibility={setVisiblePacientes} />
            <PopUpSeguranca visible={visibleSeguranca} setVisibility={setVisibleSeguranca} />
            <main className={`max-w-screen flex flex-col justify-start items-start px-10 py-10 gap-10
                                max-md:flex-col max-md:items-center max-md:px-2 max-md:gap-5 `
            }>
                <h1 className="flex flex-row gap-2 items-center font-bold color-4E4E4E text-2xl w-full max-md:justify-center">
                    <p className="barra" ></p>
                    <img src={SobreIcon} alt="Informação"
                        className="h-7" loading="lazy" />
                    Principais tópicos
                </h1>
                <section className="w-full flex flex-row justify-start items-start gap-6 flex-wrap max-md:justify-center">
                    <Card imagePath={Mobile}
                        title="Acesso"
                        text="Informações sobre acesso a plataforma."
                        setVisibility={setVisibleAccess} />
                    <Card imagePath={Pacientes}
                        title="Pacientes"
                        text="Informações sobre os pacientes em atendimento."
                        setVisibility={setVisiblePacientes} />
                    <Card imagePath={Seguranca}
                        title="Segurança"
                        text="Informações sobre a segurança do sistema."
                        setVisibility={setVisibleSeguranca} />
                </section>
            </main>
        </>
    )
}

export default SobrePage