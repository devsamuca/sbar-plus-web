import { Component, type ErrorInfo } from "react";
import type { ReactNode } from "react";

export type ErrorBoundaryProps = {
    children: ReactNode;
};

export type ErrorBoundaryState = {
    temErro: boolean;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { temErro: false };

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { temErro: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error(error, info.componentStack);
    }

    tentarNovamente = () => {
        this.setState({ temErro: false });
    };

    render() {
        if (!this.state.temErro) return this.props.children;

        return (
            <main className="w-full flex flex-col justify-center items-center px-6 py-16 gap-4">
                <div role="alert" className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center gap-3 max-w-md text-center">
                    <h1 className="text-lg font-bold color-4E4E4E">Algo deu errado nesta tela</h1>
                    <p className="text-sm color-4E4E4E">
                        Os dados já salvos não foram afetados. Tente novamente ou recarregue a página.
                    </p>
                    <div className="flex gap-2">
                        <button type="button"
                            className="bg-138CBD text-white py-1 px-4 text-sm rounded-md cursor-pointer"
                            onClick={this.tentarNovamente}>
                            Tentar novamente
                        </button>
                        <button type="button"
                            className="border border-gray-300 py-1 px-4 text-sm rounded-md cursor-pointer"
                            onClick={() => window.location.reload()}>
                            Recarregar
                        </button>
                    </div>
                </div>
            </main>
        );
    }
}

export default ErrorBoundary;
