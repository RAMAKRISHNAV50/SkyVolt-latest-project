import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

const ADMIN_EMAIL = "admin@skyvolt.com";
const ADMIN_PASSWORD = "Admin@123";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  /* AUTO LOGIN */
  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("loggedUser"));
    if (savedUser) setUser(savedUser);
  }, []);

  /* LOGIN */
  const login = (email, password) => {
    // ADMIN LOGIN
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminUser = { email, role: "admin" };
      localStorage.setItem("loggedUser", JSON.stringify(adminUser));
      setUser(adminUser);
      return adminUser;
    }

    // CLIENT LOGIN
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const validUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!validUser) return null;

    const clientUser = { email, role: "client" };
    localStorage.setItem("loggedUser", JSON.stringify(clientUser));
    setUser(clientUser);
    return clientUser;
  };

  /* SIGNUP */
  const signup = (email, password) => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const exists = users.some((u) => u.email === email);
    if (exists) return false;

    users.push({ email, password });
    localStorage.setItem("users", JSON.stringify(users));
    return true;
  };

  /* LOGOUT */
  const logout = () => {
    localStorage.removeItem("loggedUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
