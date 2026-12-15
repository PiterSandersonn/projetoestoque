package com.example.projetoestoque.DTOVenda;

import java.math.BigDecimal;

import com.example.projetoestoque.Enum.FormaPagamentoEnum;

public class DTOResumoFormaPagamento {

    private FormaPagamentoEnum formaPagamento;
    private Long quantidadeVendas;
    private BigDecimal valorFinal;

    public DTOResumoFormaPagamento() {
    }

    public DTOResumoFormaPagamento(
            FormaPagamentoEnum formaPagamento,
            Long quantidadeVendas,
            BigDecimal valorFinal
    ) {
        this.formaPagamento = formaPagamento;
        this.quantidadeVendas = quantidadeVendas;
        this.valorFinal = valorFinal;
    }

    public FormaPagamentoEnum getFormaPagamento() {
        return formaPagamento;
    }

    public void setFormaPagamento(FormaPagamentoEnum formaPagamento) {
        this.formaPagamento = formaPagamento;
    }

    public Long getQuantidadeVendas() {
        return quantidadeVendas;
    }

    public void setQuantidadeVendas(Long quantidadeVendas) {
        this.quantidadeVendas = quantidadeVendas;
    }

    public BigDecimal getValorFinal() {
        return valorFinal;
    }

    public void setValorFinal(BigDecimal valorFinal) {
        this.valorFinal = valorFinal;
    }
}