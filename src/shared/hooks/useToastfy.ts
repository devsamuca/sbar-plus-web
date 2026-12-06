import { toast } from "react-toastify"

const toAstError = (message: string) => {
    toast.error(message, { toastId: `error-${message}` });
}

const toAstSuccess = (message: string) => {
    toast.success(message, { toastId: `success-${message}` });
}

const toAstInfo = (message: string) => {
    toast.info(message, { toastId: `info-${message}` });
}

const toAstWarning = (message: string) => {
    toast.warning(message, { toastId: `warning-${message}` });
}

const toastfy = {
    toAstError,
    toAstSuccess,
    toAstInfo,
    toAstWarning
}

const useToastfy = () => toastfy
export default useToastfy
