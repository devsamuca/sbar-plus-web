export type ChatMessage = {
    id: string;
    sender: "aurora" | "user";
    text: string;
    time: string;
    erro?: string;
};
