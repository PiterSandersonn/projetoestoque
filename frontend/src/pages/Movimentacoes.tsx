import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

interface Movimentacao {
  id?: number;
  produto?: {
    id?: number;
    nome?: string;
    name_produtos?: string;
    tipoVenda?: 'UNIDADE' | 'PESO';
  };
  produtoNome?: string;
  nomeProduto?: string;
  usuario?: string | { name?: string; nome?: string; userName?: string };
  tipo?: string;
  movimentacao?: string;
  quantidade?: number;
  estoqueAnterior?: number;
  estoquePosterior?: number;
  dataHora?: string;
  tipoVenda?: 'UNIDADE' | 'PESO';
  formaPagamento?: string | null;
}

interface MovimentacoesProps {
  onNavegar?: (
    tela: 'dashboard' | 'produtos' | 'vendas' | 'movimentacoes'
  ) => void;
}

const tipoLabel: Record<string, string> = {
  CADASTRO: 'Cadastro',
  ENTRADA: 'Entrada',
  SAIDA_VENDA: 'Saída por venda',
  CANCELAMENTO: 'Cancelamento',
  PERDA: 'Perda',
  DEVOLUCAO: 'Devolução',
};

const tipoCor: Record<
  string,
  { background: string; color: string }
> = {
  CADASTRO: { background: '#eff6ff', color: '#1d4ed8' },
  ENTRADA: { background: '#ecfdf5', color: '#047857' },
  SAIDA_VENDA: { background: '#fff7ed', color: '#c2410c' },
  CANCELAMENTO: { background: '#fefce8', color: '#a16207' },
  PERDA: { background: '#fef2f2', color: '#b91c1c' },
  DEVOLUCAO: { background: '#f5f3ff', color: '#6d28d9' },
};

function obterLista(resposta: any): Movimentacao[] {
  if (Array.isArray(resposta)) return resposta;
  if (Array.isArray(resposta?.content)) return resposta.content;
  if (Array.isArray(resposta?.data)) return resposta.data;
  return [];
}

function obterNomeProduto(item: Movimentacao): string {
  return (
    item.produto?.nome ||
    item.produto?.name_produtos ||
    item.produtoNome ||
    item.nomeProduto ||
    'Produto não informado'
  );
}

function obterNomeUsuario(usuario: Movimentacao['usuario']): string {
  if (typeof usuario === 'string') return usuario;

  if (usuario) {
    return (
      usuario.name ||
      usuario.nome ||
      usuario.userName ||
      'Usuário'
    );
  }

  return 'Usuário não informado';
}

function formatarData(data?: string): string {
  if (!data) return '—';

  const valor = new Date(data);
  if (Number.isNaN(valor.getTime())) return data;

  return valor.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function obterTipoVenda(item: Movimentacao): 'UNIDADE' | 'PESO' {
  return item.produto?.tipoVenda || item.tipoVenda || 'UNIDADE';
}

function formatarFormaPagamento(forma?: string | null): string {
  if (!forma) return 'Não informado';

  const formas: Record<string, string> = {
    DINHEIRO: 'Dinheiro',
    PIX: 'Pix',
    CARTAO_CREDITO: 'Cartão de crédito',
    CARTAO_DEBITO: 'Cartão de débito',
  };

  return formas[forma] || forma.replaceAll('_', ' ');
}

function formatarQuantidade(valor: number | undefined, tipoVenda: 'UNIDADE' | 'PESO'): string {
  if (valor === undefined || valor === null) return '—';

  return Number(valor).toLocaleString('pt-BR', {
    minimumFractionDigits: tipoVenda === 'PESO' ? 3 : 0,
    maximumFractionDigits: tipoVenda === 'PESO' ? 3 : 0,
  });
}

function formatarQuantidadeComUnidade(
  valor: number | undefined,
  tipoVenda: 'UNIDADE' | 'PESO',
): string {
  return `${formatarQuantidade(valor, tipoVenda)} ${tipoVenda === 'PESO' ? 'kg' : 'un'}`;
}

export function Movimentacoes({
  onNavegar,
}: MovimentacoesProps) {
  const userId = localStorage.getItem('userId');

  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [periodo, setPeriodo] = useState<'TODOS' | 'DIA' | 'SEMANA' | 'MES'>('TODOS');
  const [carregando, setCarregando] = useState(true);
  const [acessoNegado, setAcessoNegado] = useState(false);
  const [mensagem, setMensagem] = useState<{
    texto: string;
    erro: boolean;
  } | null>(null);

  const exibirMensagem = (texto: string, erro = false) => {
    setMensagem({ texto, erro });
    window.setTimeout(() => setMensagem(null), 4500);
  };

  const carregarMovimentacoes = async () => {
    if (!userId) return;

    setCarregando(true);

    try {
      const endpoint =
        periodo === 'TODOS'
          ? '/todasMovimentacoes'
          : `/MovimentacoesPorPeriodo/${periodo}`;

      const resposta = await api.get<Movimentacao[]>(endpoint);

      setMovimentacoes(obterLista(resposta));
    } catch (error) {
      console.error('Erro ao carregar movimentações:', error);
      setMovimentacoes([]);
      exibirMensagem(
        'Não foi possível carregar o histórico de movimentações.',
        true
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');
    let tipoUsuario = '';

    try {
      const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
      tipoUsuario = String(usuario?.tipoUsuario || '').toUpperCase();
    } catch {
      tipoUsuario = '';
    }

    if (tipoUsuario && tipoUsuario !== 'ADMIN') {
      setAcessoNegado(true);
      setCarregando(false);
      return;
    }

    if (!userId) {
      localStorage.clear();
      window.location.reload();
      return;
    }

    carregarMovimentacoes();
  }, [userId, periodo]);

  const movimentacoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return movimentacoes.filter((item) => {
      const tipo = item.tipo || item.movimentacao || '';
      const correspondeTipo =
        filtroTipo === 'TODOS' || tipo === filtroTipo;

      const texto = `${obterNomeProduto(item)} ${obterNomeUsuario(
        item.usuario
      )} ${tipo} ${item.formaPagamento || ''}`.toLowerCase();

      return correspondeTipo && (!termo || texto.includes(termo));
    });
  }, [busca, filtroTipo, movimentacoes]);

  const totais = useMemo(
    () => ({
      entradas: movimentacoes.filter((item) =>
        ['CADASTRO', 'ENTRADA', 'DEVOLUCAO'].includes(
          item.tipo || item.movimentacao || ''
        )
      ).length,
      saidas: movimentacoes.filter((item) =>
        ['SAIDA_VENDA', 'PERDA'].includes(
          item.tipo || item.movimentacao || ''
        )
      ).length,
      ajustes: movimentacoes.filter((item) =>
        ['CANCELAMENTO'].includes(
          item.tipo || item.movimentacao || ''
        )
      ).length,
    }),
    [movimentacoes]
  );

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('usuarioLogado');
    window.location.reload();
  };

  if (!userId) return null;

  if (acessoNegado) {
    return (
      <div style={styles.page}>
        <aside style={styles.sidebar}>
          <div style={styles.logoArea}>
  <div style={styles.logoIcon}>MC</div>
  <div>
    <strong style={styles.logoTitle}>Mesa &amp; Caixa</strong>
    <span style={styles.logoSubtitle}>solutions dev</span>
  </div>
</div>

<nav style={styles.menu}>
  <span style={styles.menuSectionLabel}>NAVEGAÇÃO</span>
  <button
    type="button"
    onClick={() => onNavegar?.('dashboard')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>▦</span>
    Dashboard
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('produtos')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>◈</span>
    Produtos
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('vendas')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>▣</span>
    Caixa / Vendas
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('movimentacoes')}
    style={{ ...styles.menuButton, ...styles.menuButtonAtivo }}
  >
    <span style={styles.menuIcon}>↕</span>
    Movimentações
  </button>

</nav>

          <div style={styles.userArea}>
  <div style={styles.userAvatar}>AD</div>
  <div>
    <span style={styles.userLabel}>Administrador</span>
    <strong style={styles.userId}>Usuário ID {userId || "-"}</strong>
  </div>
</div>
        </aside>

        <div style={styles.mainArea}>
          <header style={styles.header}>
            <div>
              <span style={styles.headerEyebrow}>CONTROLE DE ACESSO</span>
              <strong style={styles.headerTitle}>Área administrativa</strong>
            </div>
            <button type="button" onClick={handleLogout} style={styles.logoutButton}>Sair</button>
          </header>

          <main style={styles.content}>
            <div style={styles.pageHeading}>
              <div>
                <span style={styles.eyebrow}>PERMISSÃO NECESSÁRIA</span>
                <h1 style={styles.title}>Acesso restrito</h1>
                <p style={styles.subtitle}>Esta área faz parte do controle administrativo do sistema.</p>
              </div>
            </div>

            <section style={styles.accessCard}>
              <div style={styles.accessIcon}>🔒</div>
              <div style={styles.accessContent}>
                <span style={styles.accessEyebrow}>ACESSO ADMINISTRATIVO</span>
                <h2 style={styles.accessTitle}>Você não tem permissão para acessar esta tela</h2>
                <p style={styles.accessText}>
                  O histórico de movimentações está disponível somente para usuários com perfil de administrador.
                </p>
                <div style={styles.accessActions}>
                  <button type="button" style={styles.accessPrimaryButton} onClick={() => onNavegar?.('vendas')}>
                    Ir para o caixa
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
  <div style={styles.logoIcon}>MC</div>
  <div>
    <strong style={styles.logoTitle}>Mesa &amp; Caixa</strong>
    <span style={styles.logoSubtitle}>solutions dev</span>
  </div>
</div>

<nav style={styles.menu}>
  <span style={styles.menuSectionLabel}>NAVEGAÇÃO</span>
  <button
    type="button"
    onClick={() => onNavegar?.('dashboard')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>▦</span>
    Dashboard
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('produtos')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>◈</span>
    Produtos
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('vendas')}
    style={styles.menuButton}
  >
    <span style={styles.menuIcon}>▣</span>
    Caixa / Vendas
  </button>

  <button
    type="button"
    onClick={() => onNavegar?.('movimentacoes')}
    style={{ ...styles.menuButton, ...styles.menuButtonAtivo }}
  >
    <span style={styles.menuIcon}>↕</span>
    Movimentações
  </button>

</nav>

        <div style={styles.userArea}>
  <div style={styles.userAvatar}>AD</div>
  <div>
    <span style={styles.userLabel}>Administrador</span>
    <strong style={styles.userId}>Usuário ID {userId || "-"}</strong>
  </div>
</div>
      </aside>

      <div style={styles.mainArea}>
        <header style={styles.header}>
          <div>
            <span style={styles.headerEyebrow}>AUDITORIA</span>
            <strong style={styles.headerTitle}>
              Histórico de estoque
            </strong>
          </div>

          <div style={styles.headerActions}>
            <button
              type="button"
              onClick={carregarMovimentacoes}
              disabled={carregando}
              style={styles.refreshButton}
            >
              {carregando ? 'Atualizando...' : 'Atualizar'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              style={styles.logoutButton}
            >
              Sair
            </button>
          </div>
        </header>

        <main style={styles.content}>
          <div style={styles.pageHeading}>
            <div>
              <span style={styles.eyebrow}>CONTROLE OPERACIONAL</span>
              <h1 style={styles.title}>Movimentações</h1>
              <p style={styles.subtitle}>
                Acompanhe todas as alterações realizadas no estoque.
              </p>
            </div>

            <div style={styles.statusBadge}>
              <span style={styles.statusDot} />
              Histórico atualizado
            </div>
          </div>

          {mensagem && (
            <div
              style={{
                ...styles.message,
                ...(mensagem.erro
                  ? styles.errorMessage
                  : styles.successMessage),
              }}
            >
              <strong>
                {mensagem.erro ? 'Atenção: ' : 'Concluído: '}
              </strong>
              {mensagem.texto}
            </div>
          )}

          <section style={styles.summaryGrid}>
            <ResumoCard
              titulo="MOVIMENTAÇÕES DE ENTRADA"
              valor={totais.entradas}
              cor="#047857"
              icone="↗"
              legenda="Cadastro, entrada e devolução"
            />
            <ResumoCard
              titulo="MOVIMENTAÇÕES DE SAÍDA"
              valor={totais.saidas}
              cor="#c2410c"
              icone="↘"
              legenda="Vendas e perdas registradas"
            />
            <ResumoCard
              titulo="AJUSTES E CANCELAMENTOS"
              valor={totais.ajustes}
              cor="#a16207"
              icone="↔"
              legenda="Ajustes no histórico"
            />
          </section>

          <section style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.cardTitle}>
                  Registros de movimentação
                </h2>
                <p style={styles.cardSubtitle}>
                  {movimentacoesFiltradas.length} registro(s) encontrado(s)
                </p>
              </div>

              <div style={styles.filters}>
                <select
                  value={periodo}
                  onChange={(event) =>
                    setPeriodo(
                      event.target.value as
                        | 'TODOS'
                        | 'DIA'
                        | 'SEMANA'
                        | 'MES',
                    )
                  }
                  style={styles.filterSelect}
                >
                  <option value="TODOS">Todos os períodos</option>
                  <option value="DIA">Hoje</option>
                  <option value="SEMANA">Esta semana</option>
                  <option value="MES">Este mês</option>
                </select>

                <div style={styles.filterInputWrapper}>
                  <span style={styles.searchIcon}>⌕</span>
                  <input
                    value={busca}
                    onChange={(event) => setBusca(event.target.value)}
                    placeholder="Buscar produto ou usuário..."
                    style={styles.filterInput}
                  />
                </div>

                <select
                  value={filtroTipo}
                  onChange={(event) => setFiltroTipo(event.target.value)}
                  style={styles.filterSelect}
                >
                  <option value="TODOS">Todos os tipos</option>
                  {Object.entries(tipoLabel).map(([valor, label]) => (
                    <option key={valor} value={valor}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {carregando ? (
              <div style={styles.emptyState}>
                Carregando histórico...
              </div>
            ) : movimentacoesFiltradas.length === 0 ? (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>◌</span>
                <strong style={styles.emptyTitle}>
                  Nenhuma movimentação encontrada
                </strong>
                <span>
                  Tente ajustar os filtros ou aguarde novos registros.
                </span>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeading}>
                      <th style={styles.tableCell}>DATA / HORA</th>
                      <th style={styles.tableCell}>PRODUTO</th>
                      <th style={styles.tableCell}>TIPO</th>
                      <th style={styles.tableCell}>PAGAMENTO</th>
                      <th style={styles.tableCell}>QUANTIDADE</th>
                      <th style={styles.tableCell}>ESTOQUE</th>
                      <th style={styles.tableCell}>RESPONSÁVEL</th>
                    </tr>
                  </thead>

                  <tbody>
                    {movimentacoesFiltradas.map((item, index) => {
                      const tipo =
                        item.tipo || item.movimentacao || 'OUTRO';
                      const cores = tipoCor[tipo] || {
                        background: '#f1f5f9',
                        color: '#475569',
                      };

                      return (
                        <tr
                          key={item.id ?? `${tipo}-${index}`}
                          style={styles.tableRow}
                        >
                          <td style={styles.tableCell}>
                            <span style={styles.dateText}>
                              {formatarData(item.dataHora)}
                            </span>
                          </td>

                          <td style={styles.tableCell}>
                            <strong style={styles.productName}>
                              {obterNomeProduto(item)}
                            </strong>
                          </td>

                          <td style={styles.tableCell}>
                            <span
                              style={{
                                ...styles.typeBadge,
                                backgroundColor: cores.background,
                                color: cores.color,
                              }}
                            >
                              {tipoLabel[tipo] || tipo}
                            </span>
                          </td>

                          <td style={styles.tableCell}>
                            {tipo === 'SAIDA_VENDA'
                              ? formatarFormaPagamento(item.formaPagamento)
                              : '—'}
                          </td>

                          <td
                            style={{
                              ...styles.tableCell,
                              fontWeight: '700',
                              color: '#334155',
                            }}
                          >
                            {formatarQuantidadeComUnidade(
                              item.quantidade,
                              obterTipoVenda(item),
                            )}
                          </td>

                          <td style={styles.tableCell}>
                            <span style={styles.stockChange}>
                              {formatarQuantidade(
                                item.estoqueAnterior,
                                obterTipoVenda(item),
                              )}
                              <span style={styles.arrow}>→</span>
                              <strong>
                                {formatarQuantidade(
                                  item.estoquePosterior,
                                  obterTipoVenda(item),
                                )}
                              </strong>
                            </span>
                          </td>

                          <td style={styles.tableCell}>
                            {obterNomeUsuario(item.usuario)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function ResumoCard({
  titulo,
  valor,
  cor,
  icone,
  legenda,
}: {
  titulo: string;
  valor: number;
  cor: string;
  icone: string;
  legenda: string;
}) {
  return (
    <div style={styles.summaryCard}>
      <div style={styles.summaryTop}>
        <span style={styles.summaryLabel}>{titulo}</span>
        <span
          style={{
            ...styles.summaryIcon,
            backgroundColor: `${cor}18`,
            color: cor,
          }}
        >
          {icone}
        </span>
      </div>
      <strong style={styles.summaryValue}>{valor}</strong>
      <span style={styles.summaryCaption}>{legenda}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
  },


  sidebar: {
    width: '232px',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#0b122b',
    color: '#ffffff',
  },

  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '22px 18px',
    borderBottom: '1px solid rgba(148,163,184,0.12)',
  },

  logoIcon: {
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '11px',
    background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: 900,
    letterSpacing: '-0.5px',
    boxShadow: '0 7px 16px rgba(37,99,235,0.28)',
  },

  logoTitle: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 800,
    letterSpacing: '-0.3px',
  },

  logoSubtitle: {
    display: 'block',
    marginTop: '3px',
    color: '#94a3b8',
    fontSize: '11px',
  },

  menu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    padding: '22px 11px',
  },

  menuSectionLabel: {
    margin: '0 11px 8px',
    color: '#64748b',
    fontSize: '9px',
    fontWeight: 800,
    letterSpacing: '1.4px',
  },

  menuButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '11px 12px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    color: '#aab5ce',
    fontSize: '12px',
    fontWeight: 700,
    textAlign: 'left',
    cursor: 'pointer',
  },

  menuButtonAtivo: {
    borderLeft: '3px solid #60a5fa',
    paddingLeft: '9px',
    backgroundColor: '#173b82',
    color: '#ffffff',
    boxShadow: '0 7px 16px rgba(15,23,42,0.22)',
  },

  menuIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '21px',
    height: '21px',
    flexShrink: 0,
    borderRadius: '6px',
    color: '#94a3b8',
    fontSize: '12px',
    fontWeight: 800,
  },

  userArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    marginTop: 'auto',
    padding: '15px 16px',
    borderTop: '1px solid rgba(148,163,184,0.12)',
  },

  userAvatar: {
    width: '35px',
    height: '35px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
    color: '#ffffff',
    fontSize: '10px',
    fontWeight: 800,
  },

  userLabel: {
    display: 'block',
    color: '#94a3b8',
    fontSize: '10px',
  },

  userId: {
    display: 'block',
    marginTop: '3px',
    color: '#e2e8f0',
    fontSize: '12px',
  },
  mainArea: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    minWidth: 0,
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: '72px',
    padding: '0 38px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    boxSizing: 'border-box',
  },

  headerEyebrow: {
    display: 'block',
    color: '#2563eb',
    fontSize: '10px',
    fontWeight: '800',
    letterSpacing: '1.3px',
  },

  headerTitle: {
    display: 'block',
    marginTop: '4px',
    color: '#0f172a',
    fontSize: '15px',
  },

  headerActions: {
    display: 'flex',
    gap: '10px',
  },

  refreshButton: {
    padding: '10px 15px',
    border: '1px solid #dbe3ef',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    color: '#334155',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
  },

  logoutButton: {
    padding: '10px 15px',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    backgroundColor: '#fff1f2',
    color: '#dc2626',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
  },

  content: {
    flex: 1,
    padding: '34px 38px',
    boxSizing: 'border-box',
  },

  pageHeading: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '18px',
    marginBottom: '24px',
  },

  eyebrow: {
    color: '#2563eb',
    fontSize: '11px',
    fontWeight: '800',
    letterSpacing: '1.5px',
  },

  title: {
    margin: '7px 0 4px',
    color: '#0f172a',
    fontSize: '30px',
    fontWeight: '800',
    letterSpacing: '-1px',
  },

  subtitle: {
    margin: 0,
    color: '#64748b',
    fontSize: '14px',
  },

  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '9px 12px',
    border: '1px solid #bbf7d0',
    borderRadius: '20px',
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    fontSize: '12px',
    fontWeight: '700',
  },

  statusDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: '#16a34a',
  },

  message: {
    padding: '13px 16px',
    marginBottom: '20px',
    borderRadius: '9px',
    fontSize: '13px',
  },

  successMessage: {
    color: '#166534',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
  },

  errorMessage: {
    color: '#991b1b',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
  },

  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '17px',
    marginBottom: '22px',
  },

  summaryCard: {
    minHeight: '126px',
    padding: '18px 20px',
    border: '1px solid #e2e8f0',
    borderRadius: '13px',
    backgroundColor: '#ffffff',
    boxShadow: '0 5px 18px rgba(15,23,42,0.04)',
    boxSizing: 'border-box',
  },

  summaryTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
  },

  summaryLabel: {
    color: '#64748b',
    fontSize: '10px',
    fontWeight: '800',
    letterSpacing: '0.7px',
  },

  summaryIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '29px',
    height: '29px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '800',
  },

  summaryValue: {
    display: 'block',
    marginTop: '14px',
    color: '#0f172a',
    fontSize: '25px',
  },

  summaryCaption: {
    display: 'block',
    marginTop: '5px',
    color: '#94a3b8',
    fontSize: '11px',
  },

  tableCard: {
    overflow: 'hidden',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    backgroundColor: '#ffffff',
    boxShadow: '0 5px 18px rgba(15,23,42,0.04)',
  },

  tableHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '18px',
    padding: '22px',
    borderBottom: '1px solid #f1f5f9',
  },

  cardTitle: {
    margin: 0,
    color: '#172033',
    fontSize: '16px',
    fontWeight: '800',
  },

  cardSubtitle: {
    margin: '5px 0 0',
    color: '#94a3b8',
    fontSize: '12px',
  },

  filters: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
  },

  filterInputWrapper: {
    position: 'relative',
    width: '245px',
  },

  searchIcon: {
    position: 'absolute',
    top: '7px',
    left: '10px',
    color: '#64748b',
    fontSize: '19px',
    lineHeight: 1,
  },

  filterInput: {
    width: '100%',
    padding: '10px 10px 10px 31px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: '12px',
    boxSizing: 'border-box',
  },

  filterSelect: {
    padding: '10px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#334155',
    fontSize: '12px',
  },

  tableWrapper: {
    overflowX: 'auto',
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },

  tableHeading: {
    backgroundColor: '#f8fafc',
    color: '#64748b',
    borderBottom: '1px solid #e2e8f0',
    textAlign: 'left',
    fontSize: '10px',
    letterSpacing: '0.4px',
  },

  tableRow: {
    borderBottom: '1px solid #f1f5f9',
  },

  tableCell: {
    padding: '14px 16px',
    color: '#475569',
    whiteSpace: 'nowrap',
  },

  dateText: {
    color: '#64748b',
    fontSize: '12px',
  },

  productName: {
    color: '#0f172a',
    fontSize: '13px',
  },

  typeBadge: {
    display: 'inline-block',
    padding: '5px 9px',
    borderRadius: '20px',
    fontSize: '10px',
    fontWeight: '800',
  },

  stockChange: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    color: '#64748b',
  },

  arrow: {
    color: '#94a3b8',
  },

  accessCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '28px',
    maxWidth: '820px',
    margin: '42px auto 0',
    padding: '42px',
    border: '1px solid #dbe5f3',
    borderRadius: '20px',
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)',
    boxShadow: '0 18px 45px rgba(15,23,42,0.08)',
    boxSizing: 'border-box',
  },
  accessIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '92px',
    height: '92px',
    flexShrink: 0,
    borderRadius: '24px',
    background: 'linear-gradient(135deg, #dbeafe, #eff6ff)',
    color: '#2563eb',
    fontSize: '40px',
    boxShadow: 'inset 0 0 0 1px #bfdbfe',
  },
  accessContent: {
    maxWidth: '590px',
  },
  accessEyebrow: {
    color: '#2563eb',
    fontSize: '10px',
    fontWeight: '800',
    letterSpacing: '1.4px',
  },
  accessTitle: {
    margin: '9px 0 10px',
    color: '#0f172a',
    fontSize: '25px',
    lineHeight: 1.2,
    letterSpacing: '-0.5px',
  },
  accessText: {
    margin: 0,
    color: '#64748b',
    fontSize: '14px',
    lineHeight: 1.6,
  },
  accessActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '24px',
  },
  accessPrimaryButton: {
    padding: '11px 17px',
    border: 'none',
    borderRadius: '9px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(37,99,235,0.22)',
  },

  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '260px',
    padding: '50px 20px',
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: '13px',
    gap: '6px',
  },

  emptyIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '42px',
    height: '42px',
    marginBottom: '4px',
    borderRadius: '50%',
    backgroundColor: '#f1f5f9',
    color: '#64748b',
    fontSize: '22px',
  },

  emptyTitle: {
    color: '#475569',
    fontSize: '14px',
  },
};

export default Movimentacoes;
