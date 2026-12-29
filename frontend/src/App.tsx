import React, { useEffect, useState } from 'react';

import { Login } from './pages/Login';
import Dashboard from './pages/Dashboard';
import { Produtos } from './pages/Produtos';
import { Vendas } from './pages/Vendas';
import { Movimentacoes } from './pages/Movimentacoes';

export type Tela =
  | 'dashboard'
  | 'produtos'
  | 'vendas'
  | 'movimentacoes';

interface UsuarioLogado {
  id: number;
  userName?: string;
  tipoUsuario?: string;
}

function limparDadosDaSessao() {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('usuarioLogado');
}

function obterUsuarioLogado(): UsuarioLogado | null {
  const tokenSalvo = localStorage.getItem('token');
  const userIdSalvo = localStorage.getItem('userId');
  const usuarioSalvo = localStorage.getItem('usuarioLogado');

  if (!tokenSalvo || !userIdSalvo || !usuarioSalvo) {
    return null;
  }

  const userId = Number(userIdSalvo);

  if (!Number.isInteger(userId) || userId <= 0) {
    limparDadosDaSessao();
    return null;
  }

  try {
    const usuario = JSON.parse(usuarioSalvo);

    if (!usuario || Number(usuario.id) !== userId) {
      limparDadosDaSessao();
      return null;
    }

    return {
      ...usuario,
      id: userId,
    };
  } catch {
    limparDadosDaSessao();
    return null;
  }
}

export const App: React.FC = () => {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [telaAtual, setTelaAtual] = useState<Tela>('dashboard');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [avisoSessao, setAvisoSessao] = useState('');

  function encerrarSessao() {
    limparDadosDaSessao();
    setUsuario(null);
    setTelaAtual('dashboard');
    setAvisoSessao('');
  }

  useEffect(() => {
    const usuarioSalvo = obterUsuarioLogado();
    setUsuario(usuarioSalvo);
    setCarregando(false);
  }, []);

  useEffect(() => {
    function tratarSessaoExpirada() {
      limparDadosDaSessao();
      setUsuario(null);
      setTelaAtual('dashboard');
      setAvisoSessao('Sua sessão expirou. Faça login novamente.');
    }

    window.addEventListener('auth:session-expired', tratarSessaoExpirada);

    return () => {
      window.removeEventListener('auth:session-expired', tratarSessaoExpirada);
    };
  }, []);

  if (carregando) {
    return <div style={styles.loadingContainer}>Verificando sessão...</div>;
  }

  if (!usuario) {
    return (
      <div style={styles.appContainer}>
        {avisoSessao && (
          <div role="alert" style={styles.sessionExpired}>
            {avisoSessao}
          </div>
        )}
        <Login />
      </div>
    );
  }

  return (
    <div style={styles.appContainer}>
      {telaAtual === 'dashboard' ? (
        <Dashboard onNavegar={setTelaAtual} onLogout={encerrarSessao} />
      ) : telaAtual === 'produtos' ? (
        <Produtos onNavegar={setTelaAtual} onLogout={encerrarSessao} />
      ) : telaAtual === 'vendas' ? (
        <Vendas onNavegar={setTelaAtual} />
      ) : (
        <Movimentacoes onNavegar={setTelaAtual} />
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  appContainer: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    color: '#475569',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
  },
  sessionExpired: {
    position: 'relative',
    zIndex: 10,
    padding: '12px 16px',
    borderBottom: '1px solid #fed7aa',
    backgroundColor: '#fff7ed',
    color: '#9a3412',
    fontSize: '14px',
    fontWeight: 600,
    textAlign: 'center',
  },
};

export default App;
