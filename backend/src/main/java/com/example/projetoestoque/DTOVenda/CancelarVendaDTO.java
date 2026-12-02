package com.example.projetoestoque.DTOVenda;


public class CancelarVendaDTO {
    private Long funcionarioId;
    private Long vendaId;
    private String senhaCancelamento;


    public CancelarVendaDTO(){}
    

    public Long getFuncionarioId() {
        return funcionarioId;
    }


    public void setFuncionarioId(Long funcionarioId) {
        this.funcionarioId = funcionarioId;
    }


    public Long getVendaId() {
        return vendaId;
    }


    public void setVendaId(Long vendaId) {
        this.vendaId = vendaId;
    }




    public String getSenhaCancelamento() {
        return senhaCancelamento;
    }


    public void setSenhaCancelamento(String senhaCancelamento) {
        this.senhaCancelamento = senhaCancelamento;
    }



}
