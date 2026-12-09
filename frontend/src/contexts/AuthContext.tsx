"use client";
import { useApiCall } from '@/lib/APICall';
import React, { createContext, useContext, useEffect, useState } from 'react'

// type AuthContextType = {
//     isLoggedIn: boolean;
//     hasOrg: boolean;
//     authUser: object;
// }; 

export const AuthContext = createContext<any | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const apiCall = useApiCall();

    const [isAuthLoaded, setIsAuthLoaded] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [hasOrg, setHasOrg] = useState<boolean | null>(null);
    const [authUser, setAuthUser] = useState<any | null>(null);


    const logout = async () => {
        const res = await apiCall("/api/users/auth/logout", {
            method: "POST",
            credentials: "include",
        })

        if (!res.ok) {
            throw new Error("logout failed");
        }

        setAuthUser(null);
        setIsLoggedIn(false);
        setHasOrg(null);
    }

    const values = {
        isLoggedIn,
        authUser,
        setIsLoggedIn,
        setAuthUser,
        isAuthLoaded,
        hasOrg,
        setHasOrg,
        logout
    }

    useEffect(() => {
        let cancelled = false;

        async function getCurrentUser() {
            try {
                const res = await apiCall("/api/users/auth/current-user", {
                    method: "GET",
                    credentials: "include",
                });

                if (cancelled) return;

                if (!res.ok) {
                    setAuthUser(null);
                    setIsLoggedIn(false);
                    setHasOrg(null);
                } else {
                    const body = await res.text();

                    if (cancelled) return;

                    const currentUser = body.trim() ? JSON.parse(body) : null;

                    if (!currentUser) {
                        setAuthUser(null);
                        setIsLoggedIn(false);
                        setHasOrg(null);
                    } else {
                        setAuthUser(currentUser);
                        setIsLoggedIn(true);
                        setHasOrg(currentUser.organization_id !== null);
                    }
                }

                setIsAuthLoaded(true);
            } catch (error) {
                if (cancelled) return;

                console.error("Authentication check failed:", error);
                setAuthUser(null);
                setIsLoggedIn(false);
                setHasOrg(null);
            } finally {
                if (!cancelled) {
                    setIsAuthLoaded(true);
                }
            }
        }

        getCurrentUser();

        return () => {
            cancelled = true;
        };
    }, [apiCall]);

    // useEffect(() => {
    //     // console.log("== useEffect setHasOrg in AuthContext ==")
    //     if (!isAuthLoaded)
    //         return ;

    //     if (isLoggedIn && authUser.organization_id != null) {
    //         setHasOrg(true)
    //     } else {
    //         setHasOrg(false)
    //     }

    //     if (!isLoggedIn) {
    //         localStorage.removeItem("authContext");
    //         return ;
    //     }

    //     localStorage.setItem("authContext", JSON.stringify({ isLoggedIn, authUser }))
    // }, [isLoggedIn, authUser])

    return (
        <AuthContext.Provider value={values}>
            {children}
        </AuthContext.Provider>
    )
}
