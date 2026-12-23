import { createContext, useContext, useState, ReactNode } from "react";

export interface User {
  name: string;
  email: string;
  role: "customer" | "staff";
  rewardPoints?: number;
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  updatePoints: (points: number) => void;
  isLoggedIn: boolean;
  isStaff: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);
const AUTH_URL = import.meta.env.VITE_AUTH_URL;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (u: User) => {
    const initialUser = { ...u, rewardPoints: u.rewardPoints ?? 0 };
    setUser(initialUser);

    // Hantar & simpan rekod pengguna ke microservice serepos-auth
    if (AUTH_URL) {
      fetch(`${AUTH_URL}/api/sync-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(initialUser),
      })
        .then((res) => res.json())
        .then((savedUser) => {
          if (savedUser?.email) {
            setUser((prev) => (prev ? { ...prev, rewardPoints: savedUser.rewardPoints ?? prev.rewardPoints } : prev));
          }
        })
        .catch((err) => console.error("Auth microservice sync error:", err));
    }
  };

  const logout = () => {
    setUser(null);
  };

  const updatePoints = (points: number) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (AUTH_URL) {
        fetch(`${AUTH_URL}/api/update-points`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: prev.email, points }),
        }).catch((err) => console.error("Auth points sync error:", err));
      }
      return { ...prev, rewardPoints: points };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updatePoints,
        isLoggedIn: !!user,
        isStaff: user?.role === "staff",
        isCustomer: user?.role === "customer",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
