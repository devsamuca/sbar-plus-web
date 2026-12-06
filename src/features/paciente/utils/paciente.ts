import type { Sbar } from "../../../api/types/sbar";
import type { SinaisVitais } from "../../../api/types/sinaisVitais";
import { montarPayloadSbar } from "./sbar";
import type { RascunhoSinaisVitais } from "../types/sinaisVitais";

export const montarPayloadSinaisVitais = (sv: SinaisVitais, atendimento: number): RascunhoSinaisVitais => ({
    atendimento,
    vlTemperatura: sv.vlTemperatura ?? null,
    vlFreqCard: sv.vlFreqCard ?? null,
    vlFreqRes: sv.vlFreqRes ?? null,
    vlSatO2: sv.vlSatO2 ?? null,
    vlPaSistolica: sv.vlPaSistolica ?? null,
    vlPaDiastolica: sv.vlPaDiastolica ?? null,
    vlSuporteVent: sv.vlSuporteVent || null,
    snArComprimido: sv.snArComprimido || 'N',
    vlConsciencia: sv.vlConsciencia || null,
    snNefrostomia: sv.snNefrostomia || 'N',
    snDrenos: sv.snDrenos || 'N',
    snAvp: sv.snAvp || 'N',
    snCvc: sv.snCvc || 'N',
    snPicc: sv.snPicc || 'N',
    snSvd: sv.snSvd || 'N',
    snTqtNeb: sv.snTqtNeb || 'N',
    snSng: sv.snSng || 'N',
    snSne: sv.snSne || 'N',
    snTqtVm: sv.snTqtVm || 'N',
    snMudancaDecubito: sv.snMudancaDecubito || 'N',
    snGradesElevadas: sv.snGradesElevadas || 'N',
    snAspiracao: sv.snAspiracao || 'N',
    vlPeso: sv.vlPeso ?? null,
    vlAltura: sv.vlAltura ?? null,
    snDpoc: sv.snDpoc || 'N',
});

export const assinaturaSbar = (sbar: Sbar) => JSON.stringify(montarPayloadSbar(sbar, 0));

export const assinaturaSinaisVitais = (sv: SinaisVitais) => JSON.stringify(montarPayloadSinaisVitais(sv, 0));

export const focarPrimeiroErro = () => {
    setTimeout(() => {
        const campo = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        campo?.scrollIntoView({ behavior: "smooth", block: "center" });
        campo?.focus({ preventScroll: true });
    }, 50);
};
