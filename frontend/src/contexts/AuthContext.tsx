"use client";
import React, { createContext, useContext, useEffect, useState } from 'react'

// type AuthContextType = {
//     isLoggedIn: boolean;
//     hasOrg: boolean;
//     authUser: object;
// }; 

export const AuthContext = createContext<any | null>(null);

export function AuthProvider({ children } : { children: React.ReactNode }) {
    const [isAuthLoaded, setIsAuthLoaded] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [hasOrg, setHasOrg] = useState<boolean>(false);
    const [authUser, setAuthUser] = useState<any | null>(null);

    const values = {
        isLoggedIn,
        authUser,
        setIsLoggedIn,
        setAuthUser,
        isAuthLoaded,
        hasOrg,
        setHasOrg
    }

    useEffect(() => {
        // console.log("== useEffect getFromLocalStorage in AuthContext ==")
        const localStorageAuth = localStorage.getItem("authContext")
        if (!localStorageAuth) {
            setIsAuthLoaded(true)
            return ;
        }

        const authCtx = JSON.parse(localStorageAuth);

        setIsLoggedIn(authCtx.isLoggedIn)
        setAuthUser(authCtx.authUser)

        // console.log("authCtx.authUser.organization_id", authCtx.authUser.organization_id)
        if (authCtx.authUser.organization_id === null) {
            // console.log("setting has org to false")
            setHasOrg(false)
        } else {
            // console.log("setting has org to true")
            setHasOrg(true)
        }

        setIsAuthLoaded(true)
    }, [])

    useEffect(() => {
        // console.log("== useEffect setHasOrg in AuthContext ==")
        if (!isAuthLoaded)
            return ;
        
        if (isLoggedIn && authUser.organization_id != null) {
            setHasOrg(true)
        } else {
            setHasOrg(false)
        }

        if (!isLoggedIn) {
            localStorage.removeItem("authContext");
            return ;
        }

        localStorage.setItem("authContext", JSON.stringify({ isLoggedIn, authUser }))
    }, [isLoggedIn, authUser])

    return (
        <AuthContext.Provider value={values}>
            { children }
        </AuthContext.Provider>
    )
}
