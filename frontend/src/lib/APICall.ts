import { AuthContext } from "@/contexts/AuthContext"
import { useContext } from "react"

export function useApiCall() {
    const { setIsLoggedIn } = useContext(AuthContext)

    async function apiCall(url: string, init?: RequestInit) {
        const res = await fetch(url, init)

        if (res.status === 401) {
            setIsLoggedIn(false)
        }

        return res
    }

    return apiCall
}
