import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

export type PontoGrafico = {
    x: number;
    y: number;
};

export type SerieGrafico = {
    id: string;
    rotulo: string;
    cor: string;
    tracejada?: boolean;
    pontos: PontoGrafico[];
};

export type GraficoLinhaProps = {
    titulo: string;
    series: SerieGrafico[];
    unidade: string;
    formatarX: (x: number) => string;
    formatarY?: (y: number) => string;
    altura?: number;
};

const MARGEM = { topo: 16, direita: 56, base: 28, esquerda: 44 };

const passoArredondado = (intervalo: number, divisoes: number) => {
    const bruto = intervalo / divisoes;
    const potencia = 10 ** Math.floor(Math.log10(bruto));
    const fracao = bruto / potencia;
    const passo = fracao <= 1 ? 1 : fracao <= 2 ? 2 : fracao <= 5 ? 5 : 10;
    return passo * potencia;
};

const escalaY = (valores: number[]) => {
    let min = Math.min(...valores);
    let max = Math.max(...valores);
    if (min === max) {
        const folga = Math.abs(min) * 0.1 || 1;
        min -= folga;
        max += folga;
    }
    const passo = passoArredondado(max - min, 4);
    const semNegativos = Math.min(...valores) >= 0;
    const inicio = semNegativos ? Math.max(0, Math.floor(min / passo) * passo) : Math.floor(min / passo) * passo;
    const fim = Math.ceil(max / passo) * passo;
    const marcas: number[] = [];
    for (let v = inicio; v <= fim + passo / 2; v += passo) marcas.push(Number(v.toFixed(6)));
    return { min: inicio, max: fim, marcas };
};

const formatarPadrao = (y: number) => y.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

const GraficoLinha = ({ titulo, series, unidade, formatarX, formatarY = formatarPadrao, altura = 240 }: GraficoLinhaProps) => {
    const idTitulo = useId();
    const containerRef = useRef<HTMLDivElement>(null);
    const [largura, setLargura] = useState(0);
    const [indiceAtivo, setIndiceAtivo] = useState<number | null>(null);

    useEffect(() => {
        const elemento = containerRef.current;
        if (!elemento) return;
        const observador = new ResizeObserver(([entrada]) => setLargura(entrada.contentRect.width));
        observador.observe(elemento);
        return () => observador.disconnect();
    }, []);

    const xs = useMemo(() => [...new Set(series.flatMap((s) => s.pontos.map((p) => p.x)))].sort((a, b) => a - b), [series]);
    const ys = series.flatMap((s) => s.pontos.map((p) => p.y));
    const escala = ys.length > 0 ? escalaY(ys) : null;

    const larguraPlot = Math.max(largura - MARGEM.esquerda - MARGEM.direita, 0);
    const alturaPlot = altura - MARGEM.topo - MARGEM.base;
    const xMin = xs[0] ?? 0;
    const xMax = xs[xs.length - 1] ?? 0;
    const posX = (x: number) => MARGEM.esquerda + (xMax === xMin ? larguraPlot / 2 : ((x - xMin) / (xMax - xMin)) * larguraPlot);
    const posY = (y: number) => escala ? MARGEM.topo + (1 - (y - escala.min) / (escala.max - escala.min)) * alturaPlot : 0;

    const indiceSeguro = indiceAtivo !== null && indiceAtivo < xs.length ? indiceAtivo : null;
    const xAtivo = indiceSeguro !== null ? xs[indiceSeguro] : null;

    const marcasX = useMemo(() => {
        if (xs.length <= 1 || larguraPlot === 0) return xs;
        const maximo = Math.max(2, Math.floor(larguraPlot / 110));
        if (xs.length <= maximo) return xs;
        return Array.from({ length: maximo }, (_, i) => xs[Math.round((i * (xs.length - 1)) / (maximo - 1))]);
    }, [xs, larguraPlot]);

    const aoMoverPonteiro = (evento: PointerEvent<SVGRectElement>) => {
        const caixa = evento.currentTarget.getBoundingClientRect();
        const xPonteiro = evento.clientX - caixa.left + MARGEM.esquerda;
        let melhor = 0;
        xs.forEach((x, i) => {
            if (Math.abs(posX(x) - xPonteiro) < Math.abs(posX(xs[melhor]) - xPonteiro)) melhor = i;
        });
        setIndiceAtivo(melhor);
    };

    const aoTeclar = (evento: KeyboardEvent<SVGRectElement>) => {
        if (xs.length === 0) return;
        const atual = indiceSeguro ?? xs.length - 1;
        if (evento.key === "ArrowLeft") setIndiceAtivo(Math.max(0, atual - 1));
        else if (evento.key === "ArrowRight") setIndiceAtivo(Math.min(xs.length - 1, atual + 1));
        else if (evento.key === "Home") setIndiceAtivo(0);
        else if (evento.key === "End") setIndiceAtivo(xs.length - 1);
        else return;
        evento.preventDefault();
    };

    const valoresAtivos = xAtivo === null ? [] : series
        .map((s) => ({ serie: s, ponto: s.pontos.find((p) => p.x === xAtivo) }))
        .filter((v): v is { serie: SerieGrafico; ponto: PontoGrafico } => v.ponto !== undefined);

    const caminho = (pontos: PontoGrafico[]) =>
        [...pontos].sort((a, b) => a.x - b.x).map((p, i) => `${i === 0 ? "M" : "L"}${posX(p.x)},${posY(p.y)}`).join(" ");

    const tooltipEsquerda = xAtivo === null ? 0 : posX(xAtivo);
    const tooltipNaDireita = tooltipEsquerda < largura / 2;

    return (
        <figure className="w-full flex flex-col gap-2 m-0">
            <figcaption id={idTitulo} className="text-sm font-bold text-ink">
                {titulo} <span className="font-normal text-xs text-gray-500">({unidade})</span>
            </figcaption>
            {series.length > 1 && (
                <ul className="flex flex-row gap-4 text-xs text-ink" aria-label="Legenda">
                    {series.map((s) => (
                        <li key={s.id} className="flex flex-row gap-1.5 items-center">
                            <svg width="18" height="8" aria-hidden="true">
                                <line x1="1" y1="4" x2="17" y2="4" stroke={s.cor} strokeWidth="2"
                                    strokeDasharray={s.tracejada ? "4 3" : undefined} strokeLinecap="round" />
                            </svg>
                            {s.rotulo}
                        </li>
                    ))}
                </ul>
            )}
            <div ref={containerRef} className="relative w-full" style={{ height: altura }}>
                {escala && largura > 0 && (
                    <svg width={largura} height={altura} role="img" aria-labelledby={idTitulo} className="block overflow-visible">
                        <g aria-hidden="true">
                            {escala.marcas.map((m) => (
                                <g key={m}>
                                    <line x1={MARGEM.esquerda} x2={MARGEM.esquerda + larguraPlot} y1={posY(m)} y2={posY(m)}
                                        stroke="#E5E7EB" strokeWidth="1" />
                                    <text x={MARGEM.esquerda - 8} y={posY(m)} textAnchor="end" dominantBaseline="middle"
                                        className="fill-gray-500 text-[11px]">{formatarY(m)}</text>
                                </g>
                            ))}
                            {marcasX.map((x) => (
                                <text key={x} x={posX(x)} y={altura - 8} textAnchor="middle" className="fill-gray-500 text-[11px]">
                                    {formatarX(x)}
                                </text>
                            ))}
                        </g>

                        {xAtivo !== null && (
                            <line x1={posX(xAtivo)} x2={posX(xAtivo)} y1={MARGEM.topo} y2={MARGEM.topo + alturaPlot}
                                stroke="#9CA3AF" strokeWidth="1" aria-hidden="true" />
                        )}

                        {series.map((s) => {
                            const ultimo = [...s.pontos].sort((a, b) => a.x - b.x).at(-1);
                            return (
                                <g key={s.id} aria-hidden="true">
                                    {s.pontos.length > 1 && (
                                        <path d={caminho(s.pontos)} fill="none" stroke={s.cor} strokeWidth="2"
                                            strokeLinejoin="round" strokeLinecap="round"
                                            strokeDasharray={s.tracejada ? "6 4" : undefined} />
                                    )}
                                    {s.pontos.map((p) => (
                                        <circle key={p.x} cx={posX(p.x)} cy={posY(p.y)} r={p.x === xAtivo ? 5 : 4}
                                            fill={s.cor} stroke="white" strokeWidth="2" />
                                    ))}
                                    {ultimo && (
                                        <text x={posX(ultimo.x) + 8} y={posY(ultimo.y)} dominantBaseline="middle"
                                            className="fill-ink text-[11px] font-bold">
                                            {formatarY(ultimo.y)}
                                        </text>
                                    )}
                                </g>
                            );
                        })}

                        <rect x={MARGEM.esquerda} y={MARGEM.topo} width={larguraPlot} height={alturaPlot}
                            fill="transparent" tabIndex={0} className="outline-none focus-visible:stroke-ink cursor-crosshair"
                            aria-label={`${titulo}: use as setas para percorrer os registros`}
                            onPointerMove={aoMoverPonteiro}
                            onPointerLeave={() => setIndiceAtivo(null)}
                            onFocus={() => setIndiceAtivo(xs.length - 1)}
                            onBlur={() => setIndiceAtivo(null)}
                            onKeyDown={aoTeclar} />
                    </svg>
                )}

                {xAtivo !== null && valoresAtivos.length > 0 && (
                    <div role="status" aria-live="polite"
                        className="absolute top-2 pointer-events-none bg-white rounded-md shadow-lg border border-gray-200 px-2.5 py-1.5 text-xs text-ink flex flex-col gap-1 whitespace-nowrap z-10"
                        style={tooltipNaDireita ? { left: tooltipEsquerda + 12 } : { right: largura - tooltipEsquerda + 12 }}>
                        <span className="text-gray-500">{formatarX(xAtivo)}</span>
                        {valoresAtivos.map(({ serie, ponto }) => (
                            <span key={serie.id} className="flex flex-row gap-1.5 items-center">
                                <svg width="12" height="6" aria-hidden="true">
                                    <line x1="1" y1="3" x2="11" y2="3" stroke={serie.cor} strokeWidth="2"
                                        strokeDasharray={serie.tracejada ? "3 2" : undefined} strokeLinecap="round" />
                                </svg>
                                <strong>{formatarY(ponto.y)} {unidade}</strong>
                                {series.length > 1 && <span className="text-gray-500">{serie.rotulo}</span>}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </figure>
    );
};

export default GraficoLinha;
