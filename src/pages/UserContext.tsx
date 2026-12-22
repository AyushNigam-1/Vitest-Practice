import { createContext, useContext } from "react";

const UserContext = createContext<{ email: string } | null>(null);

export function UserProvider({
    email,
    children,
}: {
    email: string;
    children: React.ReactNode;
}) {
    return (
        <UserContext.Provider value={{ email }}>{children}</UserContext.Provider>
    );
}

export function useUser() {
    const user = useContext(UserContext);
    if (!user) throw new Error("useUser must be used inside a UserProvider");
    return user;
}