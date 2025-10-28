// src/Pages/CadastroUsuario/CadastroUsuario.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext/AuthContext";
import "../../components/Formulario/CadastroForm.css"; // importa o CSS certo

export default function CadastroUsuario() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [funcao, setFuncao] = useState("engenheiro"); // 'engenheiro' | 'proprietario'

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      localStorage.removeItem("auth_user");
      localStorage.removeItem("usuarioLogado");
      await signUp({ nome, sobrenome, email, senha, funcao });
      alert("Cadastro realizado com sucesso!");
      navigate("/home");
    } catch (err) {
      alert(err.message || "Erro ao cadastrar");
    }
  }

  return (
    // Centraliza toda a página
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f9fafb",
      }}
    >
      <div className="cadastro-container">
        <h2
          style={{
            textAlign: "center",
            color: "#007f5f",
            marginBottom: "1.5rem",
          }}
        >
          Cadastro de Usuário
        </h2>

        <form className="form-cadastro" onSubmit={handleSubmit}>
          {/* Nome / Sobrenome */}
          <div className="linha">
            <div>
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                placeholder="Digite seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="sobrenome">Sobrenome</label>
              <input
                id="sobrenome"
                placeholder="Digite seu sobrenome"
                value={sobrenome}
                onChange={(e) => setSobrenome(e.target.value)}
              />
            </div>
          </div>

          {/* Email / Senha */}
          <div className="linha">
            <div>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                placeholder="Crie uma senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Função (cards com emoji centralizados) */}
          <div>
            <label className="titulo-secao">Função</label>
            <div className="funcoes centro">
              <div
                className={`funcao-card ${
                  funcao === "proprietario" ? "ativo" : ""
                }`}
                onClick={() => setFuncao("proprietario")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && setFuncao("proprietario")
                }
              >
                <span className="emoji" role="img" aria-label="proprietário">
                  👤
                </span>
                <p>Proprietário</p>
                <small>Acompanha o progresso da obra</small>
              </div>

              <div
                className={`funcao-card ${
                  funcao === "engenheiro" ? "ativo" : ""
                }`}
                onClick={() => setFuncao("engenheiro")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && setFuncao("engenheiro")
                }
              >
                <span className="emoji" role="img" aria-label="engenheiro">
                  🛠️
                </span>
                <p>Engenheiro</p>
                <small>Responsável técnico pela obra</small>
              </div>
            </div>
          </div>

          {/* Botão verde centralizado */}
          <div style={{ textAlign: "center" }}>
            <button type="submit" className="botao">
              Criar conta e entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
