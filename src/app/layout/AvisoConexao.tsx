import { useEffect, useRef, useState } from "react";
import useSaudeApi from "../../shared/hooks/useSaudeApi";
import type { SituacaoConexao } from "../../shared/hooks/useSaudeApi";
import useToastfy from "../../shared/hooks/useToastfy";

const alerta = "/icons/alerta-white.png";
const atencao = "/icons/atencao.png";

const MENSAGENS: Partial<Record<SituacaoConexao, { texto: string; critico: boolean }>> = {
    "sem-conexao": {
        texto: "Sem conexão com o servidor. O que for salvo agora não será registrado; aguarde a conexão voltar.",
        critico: true,
    },
    indisponivel: {
        texto: "O servidor está indisponível no momento. Os registros não podem ser salvos até que ele volte.",
        critico: true,
    },
    degradado: {
        texto: "O servidor está instável. Algumas funções podem falhar; confira se os registros foram salvos.",
        critico: false,
    },
};

const AvisoConexao = () => {
    const { situacao, verificar } = useSaudeApi();
    const { toAstSuccess } = useToastfy();
    const [verificando, setVerificando] = useState(false);
    const houveFalha = useRef(false);
    const mensagem = MENSAGENS[situacao];

    useEffect(() => {
        if (situacao === "sem-conexao" || situacao === "indisponivel") houveFalha.current = true;
        else if (situacao === "saudavel" && houveFalha.current) {
            houveFalha.current = false;
            toAstSuccess("Conexão com o servidor restabelecida.");
        }
    }, [situacao, toAstSuccess]);

    if (!mensagem) return null;

    const tentarAgora = async () => {
        setVerificando(true);
        await verificar();
        setVerificando(false);
    };

    return (
        <div role={mensagem.critico ? "alert" : "status"}
            className={`w-full px-4 py-2 flex flex-row gap-3 items-center justify-center text-sm max-md:justify-between max-md:text-xs
                ${mensagem.critico ? "bg-red-600 text-white" : "bg-amber-100 text-ink border-b border-amber-300"}`}>
            <img src={mensagem.critico ? alerta : atencao} alt="" className="h-4 shrink-0" />
            <span className="font-semibold">{mensagem.texto}</span>
            <button type="button" onClick={tentarAgora} disabled={verificando}
                className={`shrink-0 text-xs px-3 py-1 rounded-md cursor-pointer border disabled:cursor-not-allowed disabled:opacity-60
                    ${mensagem.critico ? "border-white hover:bg-white/15" : "border-amber-500 hover:bg-amber-200"}`}>
                {verificando ? "Verificando..." : "Tentar agora"}
            </button>
        </div>
    );
};

export default AvisoConexao;
