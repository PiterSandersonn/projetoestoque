package com.example.projetoestoque.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.projetoestoque.Models.Funcionario;

public interface Funcionariorepository extends JpaRepository<Funcionario, Long> {
    
}
