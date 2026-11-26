package com.example.projetoestoque.DTOVenda;

import com.example.projetoestoque.Enum.TipoUsuarioEnum;

public class DTOFuncionario {
    
    private Long funcionarioId;
    private boolean ativo;
    private String nome;
    private TipoUsuarioEnum tipo;

    

    public DTOFuncionario(){}

    

    public Long getFuncionarioId() {
        return funcionarioId;
    }


    public void setFuncionarioId(Long funcionarioId) {
        this.funcionarioId = funcionarioId;
    }


    public boolean isAtivo() {
        return ativo;
    }


    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }


    public String getNome() {
        return nome;
    }


    public void setNome(String nome) {
        this.nome = nome;
    }


    public TipoUsuarioEnum getTipo() {
        return tipo;
    }


    public void setTipo(TipoUsuarioEnum tipo) {
        this.tipo = tipo;
    }

}
