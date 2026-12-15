package com.example.projetoestoque.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.projetoestoque.Models.MovimentacaoEstoque;

public interface MovimentacaoRepository
        extends JpaRepository<MovimentacaoEstoque, Long> {

    /*
     * Busca todas as movimentações realizadas pelo usuário,
     * ordenando da mais recente para a mais antiga.
     *
     * Caminho dos atributos Java:
     *
     * MovimentacaoEstoque
     *     -> usuario
     *         -> userId
     */
    List<MovimentacaoEstoque>
    findByUsuario_UserIdOrderByDataHoraDesc(
            Long userId
    );

    /*
     * Busca as movimentações do usuário dentro de um período,
     * ordenando da mais recente para a mais antiga.
     */
    List<MovimentacaoEstoque>
    findByUsuario_UserIdAndDataHoraBetweenOrderByDataHoraDesc(
            Long userId,
            LocalDateTime inicio,
            LocalDateTime fim
    );
}