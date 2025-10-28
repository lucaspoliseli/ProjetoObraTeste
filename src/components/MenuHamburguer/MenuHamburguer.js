import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './MenuHamburguer.css';
import { useAuth } from '../../AuthContext/AuthContext';

function MenuHamburguer() {
  const location = useLocation();
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);
  const { user, signOut } = useAuth();

  const toggleMenu = () => setAberto(!aberto);

  // ❌ Não mostra o botão "Menu" nas telas públicas
  const rotasOcultas = ['/', '/login', '/cadastro'];
  if (rotasOcultas.includes(location.pathname)) return null;

  // normaliza papel
  const role = (user?.funcao || user?.role || user?.papel || '')
    .toString()
    .trim()
    .toLowerCase();
  const isEng = !!user && role.startsWith('eng');

  function handleLogout() {
    signOut();
    setAberto(false);
    navigate('/login', { replace: true });
  }

  return (
    <div className="menu-hamburguer-container">
      <button className="menu-botao" onClick={toggleMenu}>
        Menu
      </button>

      <nav className={`menu-links ${aberto ? 'aberto' : ''}`}>
        <Link to="/home" onClick={toggleMenu}>Home</Link>
        <Link to="/obras" onClick={toggleMenu}>Obras</Link>
        <Link to="/detalhesperfil" onClick={toggleMenu}>Perfil</Link>

        {isEng && (
          <Link to="/cadastroobra" onClick={toggleMenu} className="menu-cta">
            Criar obra
          </Link>
        )}

        {user ? (
          <button onClick={handleLogout} className="menu-sair">
            Sair
          </button>
        ) : (
          <Link to="/login" onClick={toggleMenu}>Entrar</Link>
        )}
      </nav>
    </div>
  );
}

export default MenuHamburguer;

