import type { ReactElement } from "react";

export type ButtonProps = {
    onClick : () => void;   
    isdisabled?: boolean;
    text?: ReactElement | string;
    isLoading?: boolean;
    title?: string;
}