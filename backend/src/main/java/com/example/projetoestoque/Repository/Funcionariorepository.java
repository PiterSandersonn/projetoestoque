package com.example.projetoestoque.Repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.example.projetoestoque.Models.Funcionario;
import java.util.List;

public interface Funcionariorepository
        extends JpaRepository<Funcionario, Long> {

    Funcionario findByNomeContainingIgnoreCase(
            String nome
    );
    
    List<Funcionario> findByusuario_UserId(Long userId);
}