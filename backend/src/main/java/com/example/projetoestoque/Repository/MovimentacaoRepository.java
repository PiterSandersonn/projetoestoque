package com.example.projetoestoque.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.projetoestoque.Models.MovimentacaoEstoque;

public interface MovimentacaoRepository
        extends JpaRepository<MovimentacaoEstoque, Long> {

    // Retorna todas as movimentações do usuário,
    // começando pelas mais recentes.
    List<MovimentacaoEstoque> findByUsuarioIdOrderByDataHoraDesc(Long userId);

    // Retorna as movimentações do usuário dentro de um período.
    List<MovimentacaoEstoque> findByUsuarioIdAndDataHoraBetweenOrderByDataHoraDesc(Long userId, LocalDateTime inicio, LocalDateTime fim );
    
}