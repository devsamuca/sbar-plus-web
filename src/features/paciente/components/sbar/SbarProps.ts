import type { Sbar } from "../../../../api/types/sbar"
import type { ErrosSbar } from "../../types/sbar"

export type SbarProps = {
    sbar: Sbar
    setSbar: (sbar: Sbar) => void
    errors?: ErrosSbar
}
