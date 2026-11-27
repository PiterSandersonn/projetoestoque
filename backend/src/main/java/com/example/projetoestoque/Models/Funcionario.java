package com.example.projetoestoque.Models;

import com.example.projetoestoque.Enum.TipoUsuarioEnum;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.*;


@Entity 
@Table(name = "funcionario")
public class Funcionario {

    @Column(name = "Id", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id 
    private Long funcionarioId;
    
    @Column(name = "user_name", nullable = false)
    @Size(min = 8, max = 20, message = "username deve ter entre 8 e 20 caracteries.")
    private String loginFuncionario;

    @Column(name = "password", nullable = false)
    @Size(min = 8, max = 100, message = "password deve ter entre 8 e 100 caracteries.")
    private String passwordFuncionario;

    @Column(name = "ativo")
    @NotNull(message = "Campo ativo nao pode ser nulo.")
    private boolean ativo;

    @Column(name = "cargo", nullable = false)
    private TipoUsuarioEnum tipo;

    @Column(name = "nome", nullable = false)
    private String nome;

    @ManyToOne
    @JoinColumn(name = "usuario", nullable = false)
    private User usuario;

    @OneToMany(mappedBy = "funcionario")
    private List<Venda> vendas = new ArrayList<>();

    public Funcionario(Long funcionarioId, String loginFuncionario, String passwordFuncionario){
        this.funcionarioId = funcionarioId;
        this.loginFuncionario = loginFuncionario;
        this.passwordFuncionario = passwordFuncionario;
    }

    public Funcionario(){
        this.tipo = TipoUsuarioEnum.FUNCIONARIO;
        this.ativo = true;
    }


    public Long getFuncionarioId() {
        return funcionarioId;
    }


    public void setFuncionarioId(Long funcionarioId) {
        this.funcionarioId = funcionarioId;
    }


    public String getLoginFuncionario() {
        return loginFuncionario;
    }


    public void setLoginFuncionario(String loginFuncionario) {
        this.loginFuncionario = loginFuncionario;
    }


    public String getPasswordFuncionario() {
        return passwordFuncionario;
    }


    public void setPasswordFuncionario(String passwordFuncionario) {
        this.passwordFuncionario = passwordFuncionario;
    }


    public boolean getAtivo() {
        return ativo;
    }


    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }


    public TipoUsuarioEnum getTipo() {
        return tipo;
    }


    public void setTipo(TipoUsuarioEnum tipo) {
        this.tipo = tipo;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public void setUsuario(User usuario) {
        this.usuario = usuario;
    }


    public User getUsuario() {
        return usuario;
    }

}
