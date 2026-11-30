import { AuthContext } from "@/contexts/AuthContext"
import { useContext } from "react"

export function useApiCall() {
    const authCtx = useContext(AuthContext)

    async function apiCall(url: string, init?: RequestInit) {
        const res = await fetch(url, init)

        if (res.status === 401) {
            if (authCtx) {
                authCtx.setIsLoggedIn(false)
            }
        }

        return res
    }

    return apiCall
}
