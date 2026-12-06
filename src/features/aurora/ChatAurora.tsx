import useEscape from "../../shared/hooks/useEscape";
import useFocoModal from "../../shared/hooks/useFocoModal";
import type { EstadoChatAurora } from "./types/estadoChatAurora";

export type ChatAuroraProps = {
    aberto: boolean;
    aoFechar: () => void;
    chat: EstadoChatAurora;
};
const Chat = "/icons/comente.png";
const fechar = "/icons/fechar.png";
const lixeira = "/icons/lixeira.png";

const ChatAurora = ({ aberto, aoFechar, chat }: ChatAuroraProps) => {
    const { chatMessages, chatInput, setChatInput, isChatLoading, isClearingChat, sendMessage, limparChat } = chat;
    const containerRef = useFocoModal<HTMLDivElement>(aberto);
    useEscape(aberto, aoFechar);

    return (
        <>
            {aberto && (
                <div
                    className="fixed inset-0 bg-black/35 z-40 transition-opacity duration-300"
                    onClick={aoFechar}
                />
            )}

            <div ref={containerRef} tabIndex={-1}
                role="dialog" aria-modal="true" aria-labelledby="titulo-chat-aurora"
                inert={!aberto}
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out outline-none ${aberto ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="bg-138CBD text-white p-4 flex justify-between items-center shadow-md">
                    <div className="flex items-center gap-2">
                        <img src={Chat} alt="chat" className="h-5 brightness-0 invert" />
                        <div>
                            <h2 id="titulo-chat-aurora" className="font-bold text-base leading-tight">Chat com Aurora</h2>
                            <p className="text-xs text-blue-100">Suporte à decisão clínica</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            title="Limpar conversa"
                            disabled={isClearingChat || isChatLoading}
                            className="p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={limparChat}
                        >
                            <img src={lixeira} alt="Limpar conversa" className="h-5 brightness-0 invert" />
                        </button>
                        <button
                            type="button"
                            className="p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                            onClick={aoFechar}
                        >
                            <img src={fechar} alt="Fechar" className="h-5 brightness-0 invert" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-[#F4F7FA]" aria-live="polite">
                    {chatMessages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                        >
                            <span className="text-[10px] text-gray-400 mb-1 px-1">{msg.sender === 'aurora' ? 'Aurora' : 'Você'} • {msg.time}</span>
                            <div
                                className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-line
                                    ${msg.sender === 'user'
                                        ? `bg-138CBD text-white rounded-tr-none ${msg.erro ? 'opacity-70' : ''}`
                                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}
                            >
                                {msg.text}
                            </div>
                            {msg.erro && (
                                <div role="alert" className="mt-1 flex flex-col items-end gap-1">
                                    <span className="text-xs text-red-600 text-right">{msg.erro}</span>
                                    <button type="button"
                                        disabled={isChatLoading}
                                        className="text-xs color-138CBD underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        onClick={() => sendMessage(msg.text, msg.id)}>
                                        Tentar novamente
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="self-start flex flex-col items-start max-w-[80%]">
                            <span className="text-[10px] text-gray-400 mb-1 px-1">Aurora está digitando...</span>
                            <div className="bg-white text-gray-800 p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-1.5">
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                            </div>
                        </div>
                    )}
                </div>

                <form
                    onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                    className="p-3 border-t border-gray-200 flex gap-2 items-center bg-white"
                >
                    <input
                        type="text"
                        value={chatInput}
                        maxLength={2000}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Digite uma mensagem..."
                        aria-label="Mensagem para a Aurora"
                        data-autofocus
                        className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:border-138CBD focus:outline-none"
                    />
                    <button type="submit"
                        aria-label="Enviar mensagem"
                        disabled={isChatLoading || chatInput.trim() === ''}
                        className="bg-138CBD text-white p-2 rounded-full hover:scale-105 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                            <path d="M2,21L23,12L2,3V10L17,12L2,14V21Z" />
                        </svg>
                    </button>
                </form>
            </div>
        </>
    );
};

export default ChatAurora;
