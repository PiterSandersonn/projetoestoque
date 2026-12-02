package com.example.projetoestoque.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.projetoestoque.Models.MovimentacaoEstoque;

public interface MovimentacaoRepository
        extends JpaRepository<MovimentacaoEstoque, Long> {

    /*
     * Busca todas as movimentações realizadas por um funcionário,
     * ordenando da mais recente para a mais antiga.
     *
     * Caminho dos atributos Java:
     *
     * MovimentacaoEstoque
     *     -> funcionario
     *         -> funcionarioId
     */
    List<MovimentacaoEstoque>
    findByFuncionario_FuncionarioIdOrderByDataHoraDesc(
            Long funcionarioId
    );

    /*
     * Busca as movimentações de um funcionário dentro de um período,
     * ordenando da mais recente para a mais antiga.
     */
    List<MovimentacaoEstoque>
    findByFuncionario_FuncionarioIdAndDataHoraBetweenOrderByDataHoraDesc(
            Long funcionarioId,
            LocalDateTime inicio,
            LocalDateTime fim
    );
}