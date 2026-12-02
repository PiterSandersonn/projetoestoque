package com.example.projetoestoque.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.projetoestoque.Models.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    /*
     * Busca todos os produtos pertencentes ao usuário.
     */
    List<Produto> findByUser_UserId(Long userId);

    /*
     * Busca produtos pelo nome ou categoria,
     * pertencentes ao usuário informado.
     */
    @Query("""
        SELECT p
        FROM Produto p
        WHERE p.user.userId = :userId
          AND (
                LOWER(p.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(CAST(p.categoria AS string))
                   LIKE LOWER(CONCAT('%', :busca, '%'))
              )
    """)
    List<Produto> buscarPorNomeOuCategoria(
            @Param("userId") Long userId,
            @Param("busca") String busca
    );

    /*
     * Busca produtos com quantidade menor ou igual ao limite.
     */
    List<Produto>
    findByUser_UserIdAndQuantidadeLessThanEqualOrderByQuantidadeAsc(
            Long userId,
            BigDecimal limite
    );

    /*
     * Busca produtos com uma quantidade específica.
     */
    List<Produto>
    findByUser_UserIdAndQuantidadeOrderByQuantidadeAsc(
            Long userId,
            BigDecimal quantidade
    );

    /*
     * Busca um produto pelo código dentro do usuário logado.
     */
    Optional<Produto> findByCodigoAndUser_UserId(
            Integer codigo,
            Long userId
    );
}