package com.example.projetoestoque.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.projetoestoque.Enum.StatusCaixa;
import com.example.projetoestoque.Models.Caixa;

public interface CaixaRepository extends JpaRepository<Caixa, Long> {

    /**
     * Busca um caixa do usuário pelo status.
     */
    Optional<Caixa> findByUsuario_UserIdAndStatus(
            Long userId,
            StatusCaixa status
    );

    /**
     * Busca caixas fechados com diferença de valores
     * pertencentes ao usuário dentro de um período.
     */
    @Query("""
        SELECT c
        FROM Caixa c
        WHERE c.usuario.userId = :userId
          AND c.horarioFechamento >= :inicio
          AND c.horarioFechamento < :fim
          AND c.status = com.example.projetoestoque.Enum.StatusCaixa.FECHADO
          AND c.diferenca <> 0
        ORDER BY c.horarioFechamento DESC
    """)
    List<Caixa> buscarDiferencasDoPeriodo(
            @Param("userId") Long userId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );
}