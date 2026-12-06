export type HeaderContext = {
    iniciarCarregamento: () => void;
    finalizarCarregamento: () => void;
    isHeaderLoading: boolean;
    setIsLoadingPopUpVisible: (visible: boolean) => void;
    isLoadingPopUpVisible: boolean;
}
