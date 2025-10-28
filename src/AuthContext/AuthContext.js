// src/AuthContext/AuthContext.js
import { createContext, useContext, useEffect, useState } from "react";
import { reconcileForEmail } from "../utils/reconcile"; // << importa o reconciliador

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carregar usuário salvo
  useEffect(() => {
    const saved = localStorage.getItem("currentUser");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
      } catch (e) {
        console.error("Erro ao ler usuário salvo:", e);
      }
    }
    setLoading(false);
  }, []);

  const load = (k) => JSON.parse(localStorage.getItem(k) || "[]");
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // Cadastro
  const signUp = ({ nome, sobrenome, email, senha, funcao }) => {
    const users = load("users");
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) throw new Error("Email já cadastrado");

    const newUser = {
      id: crypto.randomUUID(),
      nome: `${nome} ${sobrenome}`.trim(),
      email,
      senha,
      funcao: funcao?.toLowerCase().trim(), // padroniza 'engenheiro' | 'proprietario'
    };

    users.push(newUser);
    save("users", users);

    localStorage.setItem("currentUser", JSON.stringify(newUser));
    setUser(newUser);

    // se for proprietario, vincula obras antigas pelo e-mail
    if (newUser.funcao === "proprietario") {
      reconcileForEmail(newUser.email);
    }
  };

  // Login
  const signIn = ({ email, senha }) => {
    const users = load("users");
    const found = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
    );
    if (!found) throw new Error("Credenciais inválidas");

    localStorage.setItem("currentUser", JSON.stringify(found));
    setUser(found);

    // se for proprietario, vincula obras antigas pelo e-mail
    if ((found.funcao || "").toLowerCase().trim() === "proprietario") {
      reconcileForEmail(found.email);
    }
  };

  // Logout
  const signOut = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
