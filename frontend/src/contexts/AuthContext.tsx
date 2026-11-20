"use client";
import React, { createContext, useContext, useEffect, useState } from 'react'

// type AuthContextType = {
//     isLoggedIn: boolean
// }; 

export const AuthContext = createContext<any | null>(null);

export function AuthProvider({ children } : { children: React.ReactNode }) {
    const [isAuthLoaded, setIsAuthLoaded] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [authUser, setAuthUser] = useState(null);

    const values = {
        isLoggedIn,
        authUser,
        setIsLoggedIn,
        setAuthUser,
        isAuthLoaded
    }

    useEffect(() => {
        const localStorageAuth = localStorage.getItem("authContext")
        if (!localStorageAuth) {
            setIsAuthLoaded(true)
            return ;
        }

        const authCtx = JSON.parse(localStorageAuth);

        setIsLoggedIn(authCtx.isLoggedIn)
        setAuthUser(authCtx.authUser)

        setIsAuthLoaded(true)
    }, [])

    useEffect(() => {
        if (!isAuthLoaded)
            return ;
        
        localStorage.setItem("authContext", JSON.stringify({ isLoggedIn, authUser }))
    }, [isLoggedIn, authUser])

    return (
        <AuthContext.Provider value={values}>
            { children }
        </AuthContext.Provider>
    )
}
