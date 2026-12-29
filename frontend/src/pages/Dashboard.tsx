import React, { useEffect, useState } from "react";
import { api } from "../services/api";

type Tela = "dashboard" | "produtos" | "vendas" | "movimentacoes";

interface DashboardProps {
  onNavegar: (tela: Tela) => void;
  onLogout?: () => void;
}

interface EstoqueBaixoDTO {
  nome: string;
  quantidade: number;
}

interface CategoriasMaisVendidaDTO {
  categoria: string;
  quantidadeVendida: number;
  total: number;
}

type FormaPagamento =
  | "DINHEIRO"
  | "PIX"
  | "CARTAO_CREDITO"
  | "CARTAO_DEBITO";

interface ResumoFormaPagamentoDTO {
  formaPagamento: FormaPagamento;
  quantidadeVendas: number;
  valorFinal: number;
}

interface CaixaComDiferenca {
  id: number;
  valorInicial: number;
  valorEsperado?: number;
  valorContado?: number;
  diferenca?: number;
  horarioAbertura?: string;
  horarioFechamento?: string;
  status?: string;
  userId?: {
    id?: number;
    name?: string;
    userName?: string;
  };
  usuario?: {
    id?: number;
    name?: string;
    userName?: string;
  };
}

const formatarMoeda = (valor: number): string => {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
};

const formatarCategoria = (categoria: string): string => {
  return String(categoria || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
};

const formatarDataHora = (valor?: string): string => {
  if (!valor) return "Data não informada";

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return valor;

  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const Dashboard: React.FC<DashboardProps> = ({ onNavegar, onLogout }) => {
  const [totalVendasPeriodo, setTotalVendasPeriodo] = useState<number>(0);

  const [periodo, setPeriodo] = useState<"DIA" | "SEMANA" | "MES">("DIA");

  const [quantidadeVendasPeriodo, setQuantidadeVendasPeriodo] =
    useState<number>(0);

  const [estoqueBaixo, setEstoqueBaixo] = useState<EstoqueBaixoDTO[]>([]);

  const [estoqueZerado, setEstoqueZerado] = useState<EstoqueBaixoDTO[]>([]);

  const [categoriasMaisVendidas, setCategoriasMaisVendidas] = useState<
    CategoriasMaisVendidaDTO[]
  >([]);

  const [diferencasCaixa, setDiferencasCaixa] = useState<CaixaComDiferenca[]>(
    [],
  );

  const [formaPagamentoResumo, setFormaPagamentoResumo] =
    useState<FormaPagamento>("PIX");

  const [periodoResumo, setPeriodoResumo] =
    useState<"DIA" | "SEMANA" | "MES">("DIA");

  const [resumoFormaPagamento, setResumoFormaPagamento] = useState<
    ResumoFormaPagamentoDTO[]
  >([]);

  const [carregandoResumoPagamento, setCarregandoResumoPagamento] =
    useState(false);

  const [erroResumoPagamento, setErroResumoPagamento] = useState("");

  const [carregando, setCarregando] = useState<boolean>(true);

  const [erro, setErro] = useState<string>("");
  const [falhasRotas, setFalhasRotas] = useState<string[]>([]);
  const [acessoNegado, setAcessoNegado] = useState<boolean>(false);

  const userId = localStorage.getItem("userId");

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("usuarioLogado");
    window.location.href = "/";
  };

  const descricaoPeriodo = {
    DIA: "hoje",
    SEMANA: "nesta semana",
    MES: "neste mês",
  }[periodo];

  const carregarDashboard = async () => {
    const usuarioSalvo = localStorage.getItem("usuarioLogado");
    let tipoUsuario = "";

    try {
      const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
      tipoUsuario = String(usuario?.tipoUsuario || "").toUpperCase();
    } catch {
      tipoUsuario = "";
    }

    if (tipoUsuario && tipoUsuario !== "ADMIN") {
      setAcessoNegado(true);
      setCarregando(false);
      return;
    }

    if (!userId) {
      setErro("Usuário não encontrado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");
    setFalhasRotas([]);

    const resultados = await Promise.allSettled([
      api.get<number>(`/totalVendaPeriodo/${periodo}`),

      api.get<number>(`/quantidadeVendasPeriodo/${periodo}`),

      // Usa a mesma lista de produtos que a tela Produtos e calcula os
      // indicadores localmente para manter o mesmo critério de estoque.
      api.get<EstoqueBaixoDTO[]>("/returnProdutos?busca="),

      api.get<CategoriasMaisVendidaDTO[]>(
        `/categoriaMaisVendida/${periodo}`,
      ),

      api.get<CaixaComDiferenca[]>(`/diferencaDeCaixa/${periodo}`),
    ]);

    const [
      resultadoTotalPeriodo,
      resultadoQuantidadePeriodo,
      resultadoProdutos,
      resultadoCategorias,
      resultadoDiferencasCaixa,
    ] = resultados;

    if (resultadoTotalPeriodo.status === "fulfilled") {
      setTotalVendasPeriodo(Number(resultadoTotalPeriodo.value || 0));
    }

    if (resultadoQuantidadePeriodo.status === "fulfilled") {
      setQuantidadeVendasPeriodo(Number(resultadoQuantidadePeriodo.value || 0));
    }

    if (resultadoProdutos.status === "fulfilled") {
      const produtos = Array.isArray(resultadoProdutos.value)
        ? resultadoProdutos.value
        : [];
      const produtosNormalizados = produtos
        .map((produto) => ({
          nome: produto.nome,
          quantidade: Number(produto.quantidade),
        }))
        .filter((produto) => Number.isFinite(produto.quantidade));

      // A tela Produtos considera estoque baixo como quantidade <= 5.
      setEstoqueBaixo(
        produtosNormalizados.filter((produto) => produto.quantidade <= 5),
      );
      setEstoqueZerado(
        produtosNormalizados.filter((produto) => produto.quantidade <= 0),
      );
    } else {
      setEstoqueBaixo([]);
      setEstoqueZerado([]);
    }

    if (resultadoCategorias.status === "fulfilled") {
      setCategoriasMaisVendidas(resultadoCategorias.value || []);
    }

    if (resultadoDiferencasCaixa.status === "fulfilled") {
      setDiferencasCaixa(resultadoDiferencasCaixa.value || []);
    }

    const nomesRotas = [
      `/totalVendaPeriodo/${periodo}`,
      `/quantidadeVendasPeriodo/${periodo}`,
      "/returnProdutos?busca=",
      `/categoriaMaisVendida/${periodo}`,
      `/diferencaDeCaixa/${periodo}`,
    ];

    const falhas = resultados
      .map((resultado, index) => {
        if (resultado.status === "rejected") {
          console.error(`Falha na rota ${nomesRotas[index]}`, resultado.reason);
          return nomesRotas[index];
        }
        return null;
      })
      .filter((rota): rota is string => rota !== null);

    setFalhasRotas(falhas);

    const erroDePermissao = resultados.some(
      (resultado) =>
        resultado.status === "rejected" &&
        String(resultado.reason?.message || resultado.reason || "")
          .toLowerCase()
          .includes("administr"),
    );

    if (erroDePermissao) {
      setAcessoNegado(true);
      setErro("");
    } else if (falhas.length > 0) {
      setErro(
        falhas.length === 1
          ? "Uma informação não pôde ser carregada."
          : `${falhas.length} informações não puderam ser carregadas.`,
      );
    }

    setCarregando(false);
  };

  const consultarResumoFormaPagamento = async () => {
    setCarregandoResumoPagamento(true);
    setErroResumoPagamento("");

    try {
      const resposta = await api.get<ResumoFormaPagamentoDTO[]>(
        `/filtrarFormaPagemento/${periodoResumo}?formaPagamento=${formaPagamentoResumo}`,
      );

      setResumoFormaPagamento(Array.isArray(resposta) ? resposta : []);
    } catch (error) {
      console.error("Erro ao consultar forma de pagamento:", error);
      setResumoFormaPagamento([]);
      setErroResumoPagamento(
        error instanceof Error
          ? error.message
          : "Não foi possível consultar os recebimentos.",
      );
    } finally {
      setCarregandoResumoPagamento(false);
    }
  };

  useEffect(() => {
    carregarDashboard();
  }, [periodo]);

  const categoriaPrincipal =
    categoriasMaisVendidas.length > 0 ? categoriasMaisVendidas[0] : null;

  const resumoPagamentoAtual = resumoFormaPagamento[0] || null;

  if (acessoNegado) {
    return (
      <div style={styles.layout}>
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
              style={styles.menuButton}
              onClick={() => onNavegar("dashboard")}
            >
              <span style={styles.menuIcon}>▦</span>
              Dashboard
            </button>
            <button
              type="button"
              style={styles.menuButton}
              onClick={() => onNavegar("produtos")}
            >
              <span style={styles.menuIcon}>◈</span>
              Produtos
            </button>
            <button
              type="button"
              style={styles.menuButton}
              onClick={() => onNavegar("vendas")}
            >
              <span style={styles.menuIcon}>▣</span>
              Caixa / Vendas
            </button>
            <button
              type="button"
              style={styles.menuButton}
              onClick={() => onNavegar("movimentacoes")}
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

        <main style={styles.content}>
          <header style={styles.header}>
            <div>
              <span style={styles.eyebrow}>CONTROLE DE ACESSO</span>
              <h1 style={styles.title}>Acesso restrito</h1>
              <p style={styles.subtitle}>
                Esta área faz parte do controle administrativo do sistema.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              style={styles.logoutButton}
            >
              Sair
            </button>
          </header>

          <section style={styles.accessCard}>
            <div style={styles.accessIcon}>🔒</div>
            <div style={styles.accessContent}>
              <span style={styles.accessEyebrow}>PERMISSÃO NECESSÁRIA</span>
              <h2 style={styles.accessTitle}>
                Você não tem permissão para acessar esta tela
              </h2>
              <p style={styles.accessText}>
                O Dashboard contém informações estratégicas e está disponível
                somente para usuários com perfil de administrador.
              </p>
              <div style={styles.accessActions}>
                <button
                  type="button"
                  style={styles.accessPrimaryButton}
                  onClick={() => onNavegar("vendas")}
                >
                  Ir para o caixa
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div style={styles.layout}>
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
            style={{
              ...styles.menuButton,
              ...styles.menuButtonAtivo,
            }}
            onClick={() => onNavegar("dashboard")}
          >
            <span style={styles.menuIcon}>▦</span>
            Dashboard
          </button>

          <button
            type="button"
            style={styles.menuButton}
            onClick={() => onNavegar("produtos")}
          >
            <span style={styles.menuIcon}>◈</span>
            Produtos
          </button>

          <button
            type="button"
            style={styles.menuButton}
            onClick={() => onNavegar("vendas")}
          >
            <span style={styles.menuIcon}>▣</span>
            Caixa / Vendas
          </button>

          <button
            type="button"
            style={styles.menuButton}
            onClick={() => onNavegar("movimentacoes")}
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

      <main style={styles.content}>
        <header style={styles.header}>
          <div>
            <span style={styles.eyebrow}>VISÃO GERAL</span>

            <h1 style={styles.title}>Dashboard</h1>

            <p style={styles.subtitle}>
              Acompanhe o desempenho do seu negócio.
            </p>
          </div>

          <div style={styles.headerActions}>
            <div style={styles.periodFilters} aria-label="Período do dashboard">
              {(["DIA", "SEMANA", "MES"] as const).map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  style={{
                    ...styles.periodButton,
                    ...(periodo === opcao ? styles.periodButtonActive : {}),
                  }}
                  onClick={() => setPeriodo(opcao)}
                  disabled={carregando && periodo === opcao}
                >
                  {opcao === "DIA"
                    ? "Hoje"
                    : opcao === "SEMANA"
                      ? "Esta semana"
                      : "Este mês"}
                </button>
              ))}
            </div>

            <button
              type="button"
              style={styles.refreshButton}
              onClick={carregarDashboard}
              disabled={carregando}
            >
              ↻ {carregando ? "Atualizando..." : "Atualizar"}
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

        <section style={styles.paymentToolbar} aria-label="Resumo de recebimentos">
          <div style={styles.paymentToolbarTitle}>
            <span style={styles.paymentToolbarIcon}>$</span>
            <span>Recebimentos</span>
          </div>

          <select
            aria-label="Período dos recebimentos"
            value={periodoResumo}
            onChange={(event) =>
              setPeriodoResumo(
                event.target.value as "DIA" | "SEMANA" | "MES",
              )
            }
            disabled={carregandoResumoPagamento}
            style={styles.paymentToolbarSelect}
          >
            <option value="DIA">Hoje</option>
            <option value="SEMANA">Esta semana</option>
            <option value="MES">Este mês</option>
          </select>

          <select
            aria-label="Forma de pagamento dos recebimentos"
            value={formaPagamentoResumo}
            onChange={(event) =>
              setFormaPagamentoResumo(event.target.value as FormaPagamento)
            }
            disabled={carregandoResumoPagamento}
            style={styles.paymentToolbarSelect}
          >
            <option value="DINHEIRO">Dinheiro</option>
            <option value="PIX">Pix</option>
            <option value="CARTAO_CREDITO">Cartão de crédito</option>
            <option value="CARTAO_DEBITO">Cartão de débito</option>
          </select>

          <button
            type="button"
            style={styles.paymentToolbarButton}
            onClick={consultarResumoFormaPagamento}
            disabled={carregandoResumoPagamento}
          >
            {carregandoResumoPagamento ? "Consultando..." : "Ver resumo"}
          </button>

          {erroResumoPagamento ? (
            <span style={styles.paymentToolbarError}>{erroResumoPagamento}</span>
          ) : resumoPagamentoAtual ? (
            <span style={styles.paymentToolbarResult}>
              {formatarMoeda(Number(resumoPagamentoAtual.valorFinal || 0))}
              <small style={styles["paymentToolbarResult small"]}>
                {Number(resumoPagamentoAtual.quantidadeVendas || 0)} venda(s)
              </small>
            </span>
          ) : (
            <span style={styles.paymentToolbarHint}>Consulte por período</span>
          )}
        </section>

        {erro && (
          <div style={styles.warning}>
            <strong>Atenção:</strong> {erro}
            {falhasRotas.length > 0 && (
              <div style={styles.failedRoutes}>
                <strong>Rota(s) com erro:</strong>
                {falhasRotas.map((rota) => (
                  <code key={rota} style={styles.failedRoute}>
                    {rota}
                  </code>
                ))}
              </div>
            )}
          </div>
        )}

        {carregando ? (
          <div style={styles.loadingCard}>
            <div style={styles.spinner}>⟳</div>
            <p>Carregando informações do dashboard...</p>
          </div>
        ) : (
          <>
            <section style={styles.cardsGrid}>
              <div
                style={{
                  ...styles.card,
                  ...styles.cardBlue,
                }}
              >
                <div style={styles.cardTop}>
                  <span style={styles.cardLabel}>
                    VENDAS{" "}
                    {periodo === "DIA"
                      ? "DE HOJE"
                      : periodo === "SEMANA"
                        ? "DA SEMANA"
                        : "DO MÊS"}
                  </span>

                  <span style={styles.cardIcon}>$</span>
                </div>

                <strong style={styles.cardValue}>
                  {formatarMoeda(totalVendasPeriodo)}
                </strong>

                <span style={styles.cardDescription}>
                  Total recebido no período
                </span>
              </div>

              <div
                style={{
                  ...styles.card,
                  ...styles.cardPurple,
                }}
              >
                <div style={styles.cardTop}>
                  <span style={styles.cardLabel}>VENDAS REALIZADAS</span>

                  <span style={styles.cardIcon}>#</span>
                </div>

                <strong style={styles.cardValue}>
                  {quantidadeVendasPeriodo}
                </strong>

                <span style={styles.cardDescription}>
                  Vendas concluídas no período
                </span>
              </div>

              <div
                style={{
                  ...styles.card,
                  ...styles.cardOrange,
                }}
              >
                <div style={styles.cardTop}>
                  <span style={styles.cardLabel}>ESTOQUE BAIXO</span>

                  <span style={styles.cardIcon}>!</span>
                </div>

                <strong style={styles.cardValue}>{estoqueBaixo.length}</strong>

                <span style={styles.cardDescription}>
                  Produtos com quantidade até 5
                </span>
              </div>
            </section>

            <section style={styles.columns}>
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <div>
                    <h2 style={styles.panelTitle}>Categorias mais vendidas</h2>

                    <p style={styles.panelSubtitle}>
                      Ranking por quantidade de itens
                    </p>
                  </div>

                  <span style={styles.panelBadge}>
                    {categoriasMaisVendidas.length}
                  </span>
                </div>

                {categoriasMaisVendidas.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={styles.emptyIcon}>◌</span>

                    <p>Nenhuma venda paga encontrada.</p>
                  </div>
                ) : (
                  <div style={styles.categoryList}>
                    {categoriasMaisVendidas
                      .slice(0, 5)
                      .map((categoria, index) => (
                        <div
                          key={`${categoria.categoria}-${index}`}
                          style={styles.categoryRow}
                        >
                          <div style={styles.rank}>{index + 1}</div>

                          <div style={styles.categoryInfo}>
                            <strong>
                              {formatarCategoria(categoria.categoria)}
                            </strong>

                            <div style={styles.progressBackground}>
                              <div
                                style={{
                                  ...styles.progress,
                                  width: `${Math.max(
                                    8,
                                    Math.min(
                                      100,
                                      (Number(categoria.quantidadeVendida) /
                                        Number(
                                          categoriaPrincipal?.quantidadeVendida ||
                                            1,
                                        )) *
                                        100,
                                    ),
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>

                          <strong style={styles.categoryQuantity}>
                            {categoria.quantidadeVendida}
                          </strong>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <div>
                    <h2 style={styles.panelTitle}>Produtos sem estoque</h2>

                    <p style={styles.panelSubtitle}>Reposição necessária</p>
                  </div>

                  <span
                    style={{
                      ...styles.panelBadge,
                      ...styles.badgeRed,
                    }}
                  >
                    {estoqueZerado.length}
                  </span>
                </div>

                {estoqueZerado.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={styles.emptyIcon}>✓</span>

                    <p>Nenhum produto está sem estoque.</p>
                  </div>
                ) : (
                  <div style={styles.productList}>
                    {estoqueZerado.slice(0, 5).map((produto, index) => (
                      <div
                        key={`${produto.nome}-${index}`}
                        style={styles.productRow}
                      >
                        <div
                          style={{
                            ...styles.productIcon,
                            ...styles.productIconRed,
                          }}
                        >
                          !
                        </div>

                        <div style={styles.productInfo}>
                          <strong>{produto.nome}</strong>

                          <span>Quantidade: 0</span>
                        </div>

                        <span style={styles.statusDanger}>Repor</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={styles.panelTitle}>Produtos com estoque baixo</h2>

                  <p style={styles.panelSubtitle}>
                    Acompanhe os produtos que precisam de atenção
                  </p>
                </div>

                <span
                  style={{
                    ...styles.panelBadge,
                    ...styles.badgeOrange,
                  }}
                >
                  {estoqueBaixo.length}
                </span>
              </div>

              {estoqueBaixo.length === 0 ? (
                <div style={styles.emptyState}>
                  <span style={styles.emptyIcon}>✓</span>

                  <p>Nenhum produto com estoque baixo.</p>
                </div>
              ) : (
                <div style={styles.lowStockGrid}>
                  {estoqueBaixo.slice(0, 8).map((produto, index) => (
                    <div
                      key={`${produto.nome}-${index}`}
                      style={styles.lowStockItem}
                    >
                      <div>
                        <strong>{produto.nome}</strong>

                        <span> Estoque atual</span>
                      </div>

                      <strong style={styles.lowStockQuantity}>
                        {produto.quantidade}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={styles.panelTitle}>Diferenças de caixa</h2>

                  <p style={styles.panelSubtitle}>
                    Acompanhe sobras e faltas identificadas nos fechamentos{" "}
                    {descricaoPeriodo}
                  </p>
                </div>

                <span
                  style={{
                    ...styles.panelBadge,
                    ...(diferencasCaixa.length > 0
                      ? styles.badgeRed
                      : styles.badgeGreen),
                  }}
                >
                  {diferencasCaixa.length}
                </span>
              </div>

              {diferencasCaixa.length === 0 ? (
                <div style={styles.emptyState}>
                  <span style={styles.emptyIcon}>✓</span>
                  <p>Nenhuma diferença de caixa no período selecionado.</p>
                </div>
              ) : (
                <div style={styles.differenceList}>
                  {diferencasCaixa.map((caixa) => {
                    const diferenca = Number(caixa.diferenca || 0);
                    const responsavel =
                      caixa.usuario?.name ||
                      caixa.usuario?.userName ||
                      caixa.userId?.name ||
                      caixa.userId?.userName ||
                      `Usuário ${userId}`;

                    const estiloDiferenca =
                      diferenca < 0
                        ? styles.differenceNegative
                        : diferenca > 0
                          ? styles.differencePositive
                          : styles.differenceZero;

                    const textoDiferenca =
                      diferenca < 0
                        ? "Falta no caixa"
                        : diferenca > 0
                          ? "Sobra no caixa"
                          : "Caixa conferido";

                    return (
                      <div key={caixa.id} style={styles.differenceRow}>
                        <div style={styles.differenceIcon}>!</div>

                        <div style={styles.differenceInfo}>
                          <strong>{responsavel}</strong>
                          <span style={styles.differenceInfoSecondary}>
                            Fechamento:{" "}
                            {formatarDataHora(caixa.horarioFechamento)}
                          </span>
                        </div>

                        <div style={styles.differenceValues}>
                          <span>
                            Esperado:{" "}
                            {formatarMoeda(Number(caixa.valorEsperado || 0))}
                          </span>
                          <span>
                            Contado:{" "}
                            {formatarMoeda(Number(caixa.valorContado || 0))}
                          </span>
                        </div>

                        <div style={styles.differenceResult}>
                          <strong style={estiloDiferenca}>
                            {diferenca > 0 ? "+" : ""}
                            {formatarMoeda(diferenca)}
                          </strong>
                          <span style={estiloDiferenca}>{textoDiferenca}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  layout: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
  },

  sidebar: {
    width: "232px",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#0b122b",
    color: "#ffffff",
  },

  logoArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "22px 18px",
    borderBottom: "1px solid rgba(148,163,184,0.12)",
  },

  logoIcon: {
    width: "36px",
    height: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "11px",
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: 900,
    letterSpacing: "-0.5px",
    boxShadow: "0 7px 16px rgba(37,99,235,0.28)",
  },

  logoTitle: {
    display: "block",
    fontSize: "13px",
    fontWeight: 800,
    letterSpacing: "-0.3px",
  },

  logoSubtitle: {
    display: "block",
    marginTop: "3px",
    color: "#94a3b8",
    fontSize: "11px",
  },

  menu: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    padding: "22px 11px",
  },

  menuSectionLabel: {
    margin: "0 11px 8px",
    color: "#64748b",
    fontSize: "9px",
    fontWeight: 800,
    letterSpacing: "1.4px",
  },

  menuButton: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    width: "100%",
    padding: "11px 12px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "transparent",
    color: "#aab5ce",
    fontSize: "12px",
    fontWeight: 700,
    textAlign: "left",
    cursor: "pointer",
  },

  menuButtonAtivo: {
    borderLeft: "3px solid #60a5fa",
    paddingLeft: "9px",
    backgroundColor: "#173b82",
    color: "#ffffff",
    boxShadow: "0 7px 16px rgba(15,23,42,0.22)",
  },

  menuIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "21px",
    height: "21px",
    flexShrink: 0,
    borderRadius: "6px",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: 800,
  },

  userArea: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    marginTop: "auto",
    padding: "15px 16px",
    borderTop: "1px solid rgba(148,163,184,0.12)",
  },

  userAvatar: {
    width: "35px",
    height: "35px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: 800,
  },

  userLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "10px",
  },

  userId: {
    display: "block",
    marginTop: "3px",
    color: "#e2e8f0",
    fontSize: "12px",
  },

  content: {
    flex: 1,
    minWidth: 0,
    padding: "34px 38px",
  },

  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "28px",
  },

  eyebrow: {
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.5px",
  },

  title: {
    margin: "7px 0 4px",
    color: "#0f172a",
    fontSize: "30px",
    fontWeight: 800,
    letterSpacing: "-1px",
  },

  subtitle: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
  },

  headerActions: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: "12px",
  },

  periodFilters: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px",
    border: "1px solid #dbe3ef",
    borderRadius: "9px",
    backgroundColor: "#ffffff",
  },

  periodButton: {
    padding: "8px 11px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "transparent",
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 700,
    cursor: "pointer",
  },

  periodButtonActive: {
    backgroundColor: "#eaf2ff",
    color: "#1d4ed8",
  },

  refreshButton: {
    padding: "11px 17px",
    border: "1px solid #dbe3ef",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },

  logoutButton: {
    padding: "10px 15px",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    backgroundColor: "#fff1f2",
    color: "#dc2626",
    fontSize: "12px",
    fontWeight: 700,
    cursor: "pointer",
  },

  warning: {
    marginBottom: "20px",
    padding: "13px 16px",
    border: "1px solid #fed7aa",
    borderRadius: "9px",
    backgroundColor: "#fff7ed",
    color: "#9a3412",
    fontSize: "13px",
  },

  failedRoutes: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    marginTop: "8px",
  },

  failedRoute: {
    width: "fit-content",
    padding: "3px 6px",
    borderRadius: "4px",
    backgroundColor: "#ffedd5",
    color: "#9a3412",
    fontSize: "11px",
  },

  loadingCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "300px",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    backgroundColor: "#ffffff",
    color: "#64748b",
  },

  spinner: {
    marginBottom: "10px",
    color: "#2563eb",
    fontSize: "28px",
  },

  cardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "17px",
    marginBottom: "22px",
  },

  card: {
    minHeight: "144px",
    padding: "20px",
    borderRadius: "13px",
    color: "#ffffff",
    boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
  },

  cardBlue: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
  },

  cardPurple: {
    background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
  },

  cardOrange: {
    background: "linear-gradient(135deg, #ea580c, #c2410c)",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  cardLabel: {
    opacity: 0.82,
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "0.8px",
  },

  cardIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "27px",
    height: "27px",
    borderRadius: "8px",
    backgroundColor: "rgba(255,255,255,0.18)",
    fontSize: "14px",
    fontWeight: 800,
  },

  cardValue: {
    display: "block",
    marginTop: "19px",
    fontSize: "25px",
    letterSpacing: "-0.5px",
  },

  cardDescription: {
    display: "block",
    marginTop: "7px",
    opacity: 0.78,
    fontSize: "11px",
  },

  columns: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "16px",
    marginBottom: "16px",
  },

  paymentToolbar: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "22px",
    padding: "9px 11px",
    border: "1px solid #e2e8f0",
    borderRadius: "11px",
    backgroundColor: "rgba(255,255,255,0.78)",
    boxShadow: "0 3px 12px rgba(15,23,42,0.03)",
  },

  paymentToolbarTitle: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    marginRight: "4px",
    color: "#334155",
    fontSize: "12px",
    fontWeight: 800,
  },

  paymentToolbarIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "23px",
    height: "23px",
    borderRadius: "7px",
    backgroundColor: "#eff6ff",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: 800,
  },

  paymentToolbarSelect: {
    height: "32px",
    padding: "0 9px",
    border: "1px solid #e2e8f0",
    borderRadius: "7px",
    outline: "none",
    backgroundColor: "#ffffff",
    color: "#475569",
    fontSize: "11px",
    fontWeight: 600,
    cursor: "pointer",
  },

  paymentToolbarButton: {
    height: "32px",
    padding: "0 12px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: 800,
    cursor: "pointer",
  },

  paymentToolbarHint: {
    marginLeft: "auto",
    color: "#94a3b8",
    fontSize: "11px",
  },

  paymentToolbarResult: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    marginLeft: "auto",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: 800,
  },

  "paymentToolbarResult small": {
    color: "#64748b",
    fontSize: "10px",
    fontWeight: 600,
  },

  paymentToolbarError: {
    marginLeft: "auto",
    color: "#b91c1c",
    fontSize: "11px",
  },

  paymentSummaryPanel: {
    marginBottom: "22px",
    padding: "24px",
    border: "1px solid #bfdbfe",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)",
    boxShadow: "0 8px 24px rgba(37,99,235,0.08)",
  },

  paymentSummaryHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "20px",
  },

  paymentSummaryHeading: {
    display: "flex",
    alignItems: "flex-start",
    gap: "13px",
  },

  paymentSummaryIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "42px",
    height: "42px",
    flexShrink: 0,
    borderRadius: "12px",
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "20px",
    fontWeight: 800,
    boxShadow: "0 7px 15px rgba(37,99,235,0.22)",
  },

  paymentSummaryEyebrow: {
    display: "block",
    marginBottom: "5px",
    color: "#2563eb",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "1.2px",
  },

  paymentSummaryHint: {
    padding: "7px 10px",
    borderRadius: "20px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },

  paymentSummaryControls: {
    display: "grid",
    gridTemplateColumns: "minmax(150px, 0.8fr) minmax(190px, 1fr) auto",
    alignItems: "end",
    gap: "12px",
  },

  paymentField: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  paymentFieldLabel: {
    color: "#475569",
    fontSize: "11px",
    fontWeight: 800,
  },

  paymentSelect: {
    width: "100%",
    minHeight: "42px",
    padding: "0 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    outline: "none",
    backgroundColor: "#ffffff",
    color: "#1e293b",
    fontSize: "13px",
    fontWeight: 600,
  },

  paymentQueryButton: {
    minHeight: "42px",
    padding: "0 17px",
    border: "none",
    borderRadius: "9px",
    background: "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 7px 15px rgba(37,99,235,0.2)",
  },

  paymentResult: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "18px",
    marginTop: "20px",
    padding: "16px 18px",
    border: "1px solid #bfdbfe",
    borderRadius: "11px",
    backgroundColor: "rgba(255,255,255,0.82)",
  },

  paymentResultLabel: {
    display: "block",
    marginBottom: "4px",
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 700,
  },

  paymentResultValue: {
    display: "block",
    color: "#1d4ed8",
    fontSize: "25px",
    letterSpacing: "-0.5px",
  },

  paymentResultMeta: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
    color: "#334155",
    fontSize: "12px",
    fontWeight: 800,
  },

  "paymentResultMeta span": {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 600,
  },

  paymentEmpty: {
    marginTop: "17px",
    padding: "13px",
    borderRadius: "9px",
    backgroundColor: "rgba(255,255,255,0.7)",
    color: "#64748b",
    fontSize: "12px",
    textAlign: "center",
  },

  paymentError: {
    marginTop: "17px",
    padding: "12px 14px",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    backgroundColor: "#fef2f2",
    color: "#b91c1c",
    fontSize: "12px",
  },

  panel: {
    marginBottom: "16px",
    padding: "17px",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    backgroundColor: "#ffffff",
    boxShadow: "0 5px 18px rgba(15,23,42,0.04)",
  },

  panelHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "13px",
  },

  panelTitle: {
    margin: 0,
    color: "#172033",
    fontSize: "16px",
    fontWeight: 800,
  },

  panelSubtitle: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },

  panelBadge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "28px",
    height: "25px",
    padding: "0 8px",
    borderRadius: "20px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: 800,
  },

  badgeRed: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
  },

  badgeOrange: {
    backgroundColor: "#ffedd5",
    color: "#c2410c",
  },

  categoryList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  categoryRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  rank: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "27px",
    height: "27px",
    flexShrink: 0,
    borderRadius: "8px",
    backgroundColor: "#eff6ff",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: 800,
  },

  categoryInfo: {
    flex: 1,
    minWidth: 0,
    color: "#334155",
    fontSize: "13px",
  },

  progressBackground: {
    width: "100%",
    height: "5px",
    marginTop: "7px",
    overflow: "hidden",
    borderRadius: "10px",
    backgroundColor: "#e2e8f0",
  },

  progress: {
    height: "100%",
    borderRadius: "10px",
    backgroundColor: "#2563eb",
  },

  categoryQuantity: {
    color: "#0f172a",
    fontSize: "13px",
  },

  productList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  productRow: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  productIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "31px",
    height: "31px",
    flexShrink: 0,
    borderRadius: "9px",
    fontWeight: 800,
  },

  productIconRed: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
  },

  productInfo: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: "3px",
    minWidth: 0,
    color: "#334155",
    fontSize: "13px",
  },

  statusDanger: {
    padding: "5px 8px",
    borderRadius: "6px",
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
    fontSize: "10px",
    fontWeight: 800,
  },

  lowStockGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "9px",
  },

  lowStockItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "10px 12px",
    border: "1px solid #fed7aa",
    borderRadius: "10px",
    backgroundColor: "#fffaf5",
    color: "#334155",
    fontSize: "13px",
  },

  lowStockQuantity: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "32px",
    height: "30px",
    borderRadius: "8px",
    backgroundColor: "#ffedd5",
    color: "#c2410c",
    fontSize: "13px",
  },

  badgeGreen: {
    backgroundColor: "#dcfce7",
    color: "#15803d",
  },

  differenceList: {
    display: "flex",
    flexDirection: "column",
    gap: "9px",
  },

  differenceRow: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    padding: "10px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
  },

  differenceIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "32px",
    height: "32px",
    flexShrink: 0,
    borderRadius: "9px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    fontWeight: 800,
  },

  differenceInfo: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: "4px",
    minWidth: "180px",
    color: "#334155",
    fontSize: "13px",
  },

  differenceInfoSecondary: {
    color: "#94a3b8",
    fontSize: "11px",
  },

  differenceValues: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    minWidth: "170px",
    color: "#64748b",
    fontSize: "11px",
  },

  differenceResult: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
    minWidth: "125px",
    fontSize: "11px",
  },

  differencePositive: {
    color: "#15803d",
  },

  differenceNegative: {
    color: "#dc2626",
  },

  differenceZero: {
    color: "#2563eb",
  },

  accessCard: {
    display: "flex",
    alignItems: "center",
    gap: "28px",
    maxWidth: "820px",
    margin: "42px auto 0",
    padding: "42px",
    border: "1px solid #dbe5f3",
    borderRadius: "20px",
    background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
    boxShadow: "0 18px 45px rgba(15,23,42,0.08)",
  },

  accessIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "92px",
    height: "92px",
    flexShrink: 0,
    borderRadius: "24px",
    background: "linear-gradient(135deg, #dbeafe, #eff6ff)",
    color: "#2563eb",
    fontSize: "40px",
    boxShadow: "inset 0 0 0 1px #bfdbfe",
  },

  accessContent: {
    maxWidth: "590px",
  },

  accessEyebrow: {
    color: "#2563eb",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "1.4px",
  },

  accessTitle: {
    margin: "9px 0 10px",
    color: "#0f172a",
    fontSize: "25px",
    lineHeight: 1.2,
    letterSpacing: "-0.5px",
  },

  accessText: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  accessActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "24px",
  },

  accessPrimaryButton: {
    padding: "11px 17px",
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(37,99,235,0.22)",
  },

  emptyState: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    minHeight: "54px",
    padding: "7px 0",
    color: "#94a3b8",
    textAlign: "center",
    fontSize: "13px",
  },

  emptyIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "28px",
    height: "28px",
    marginBottom: 0,
    borderRadius: "50%",
    backgroundColor: "#f1f5f9",
    color: "#64748b",
    fontSize: "15px",
    fontWeight: 800,
  },
};

export default Dashboard;
