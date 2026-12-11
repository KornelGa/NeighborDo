import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

function loadUser() {
  try {
    // felhasználó csak akkor számít bejelentkezettnek, ha token is van hozzá
    if (!localStorage.getItem("token")) return null;
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function clearStorage() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", token);
  };

  const logout = () => {
    setUser(null);
    clearStorage();
  };

  // az api.js ezt küldi, ha a szerver 401-et ad (lejárt token)
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      clearStorage();
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
