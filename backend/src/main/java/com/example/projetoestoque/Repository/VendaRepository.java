package com.example.projetoestoque.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.projetoestoque.DTOVenda.DTOResumoFormaPagamento;
import com.example.projetoestoque.Enum.FormaPagamentoEnum;
import com.example.projetoestoque.Enum.StatusEnum;
import com.example.projetoestoque.Models.Venda;

public interface VendaRepository extends JpaRepository<Venda, Long> {

    /*
     * Soma as vendas de um caixa específico,
     * filtrando por forma de pagamento e status.
     */
    @Query("""
        SELECT COALESCE(SUM(v.total), 0)
        FROM Venda v
        WHERE v.caixa.id = :caixaId
          AND v.pagamento = :pagamento
          AND v.statusPagamento = :status
    """)
    BigDecimal somarVendasDoCaixa(
            @Param("caixaId") Long caixaId,
            @Param("pagamento") FormaPagamentoEnum pagamento,
            @Param("status") StatusEnum status
    );

    /*
     * Busca vendas de um período,
     * filtradas pelo usuário e pelo status.
     *
     * Caminho atual:
     * Venda
     *   -> caixa
     *       -> usuario
     *           -> userId
     */
    @Query("""
        SELECT v
        FROM Venda v
        WHERE v.dataVenda BETWEEN :dataInicial AND :dataFinal
          AND v.caixa.usuario.userId = :userId
          AND v.statusPagamento = :statusPagamento
    """)
    List<Venda> buscarVendasPorPeriodoEUsuario(
            @Param("dataInicial") LocalDate dataInicial,
            @Param("dataFinal") LocalDate dataFinal,
            @Param("userId") Long userId,
            @Param("statusPagamento") StatusEnum statusPagamento
    );

    /*
     * Busca vendas de um período,
     * filtradas por usuário, forma de pagamento e status.
     */
    @Query("""
        SELECT v
        FROM Venda v
        WHERE v.dataVenda BETWEEN :dataInicial AND :dataFinal
          AND v.caixa.usuario.userId = :userId
          AND v.pagamento = :pagamento
          AND v.statusPagamento = :statusPagamento
    """)
    List<Venda> buscarVendasPorPeriodoUsuarioEPagamento(
            @Param("dataInicial") LocalDate dataInicial,
            @Param("dataFinal") LocalDate dataFinal,
            @Param("userId") Long userId,
            @Param("pagamento") FormaPagamentoEnum pagamento,
            @Param("statusPagamento") StatusEnum statusPagamento
    );

   @Query("""
    SELECT new com.example.projetoestoque.DTOVenda.DTOResumoFormaPagamento(
        v.pagamento,
        COUNT(v),
        COALESCE(SUM(v.total), 0)
    )
    FROM Venda v
    WHERE v.dataVenda BETWEEN :dataInicial AND :dataFinal
      AND v.caixa.usuario.userId = :userId
      AND v.pagamento = :pagamento
      AND v.statusPagamento = :statusPagamento
    GROUP BY v.pagamento
    """)
    List<DTOResumoFormaPagamento> resumirVendasPorFormaPagamento(
        @Param("dataInicial") LocalDate dataInicial,
        @Param("dataFinal") LocalDate dataFinal,
        @Param("userId") Long userId,
        @Param("pagamento") FormaPagamentoEnum pagamento,
        @Param("statusPagamento") StatusEnum statusPagamento
);
}