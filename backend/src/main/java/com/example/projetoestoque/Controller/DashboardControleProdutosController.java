package com.example.projetoestoque.Controller;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.projetoestoque.Services.CaixaService;
import com.example.projetoestoque.Services.ServiceDashboardVendas;
import com.example.projetoestoque.Services.VendaService;
import com.example.projetoestoque.DTOVenda.CategoriasMaisVendidaDTO;
import com.example.projetoestoque.DTOVenda.DTOResumoFormaPagamento;
import com.example.projetoestoque.DTOVenda.EstoqueBaixoDTO;
import com.example.projetoestoque.Enum.EnumPeriodo;
import com.example.projetoestoque.Enum.FormaPagamentoEnum;
import com.example.projetoestoque.Models.Caixa;

import java.util.List;

@RestController
@CrossOrigin(origins = "*") 
public class DashboardControleProdutosController {

    @Autowired 
    private ServiceDashboardVendas serviceDashboardVendas;

    @Autowired 
    private CaixaService caixaService;

    @Autowired 
    private VendaService vendaService;

    //Total vendas hoje.
    @GetMapping("/totalVendaPeriodo/{periodo}")
    public ResponseEntity<?> totalVendasDia(@RequestHeader("Authorization") String authorization, @PathVariable("periodo") EnumPeriodo periodo){
        try {
            BigDecimal totalVendas = this.serviceDashboardVendas.totalVendasPeriodo(authorization, periodo);
            return ResponseEntity.ok().body(totalVendas);
        } catch (RuntimeException e) {
           return  ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }                                                                   


    // produtos com estoque inferior a 5
    @GetMapping("/estoqueBaixo")
    public ResponseEntity<?> estoqueBaixo(@RequestHeader("Authorization") String authorization){
        try {
            List<EstoqueBaixoDTO> estoqueBaixo = this.serviceDashboardVendas.produtosEstoqueBaixo(authorization);
            return ResponseEntity.ok().body(estoqueBaixo);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }

    //produtos estoque zerado.
    @GetMapping("/produtosEstoqueVazio")
    public ResponseEntity<?> produtosEstoqueVazio(@RequestHeader("Authorization") String authorization){
        try {
            List<EstoqueBaixoDTO> estoqueZerado = this.serviceDashboardVendas.produtosEstoqueZerado(authorization);
            return ResponseEntity.ok().body(estoqueZerado);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }

    }
    @GetMapping("/diferencaDeCaixa/{periodo}")
    public ResponseEntity<?> diferencaDeCaixa(@RequestHeader("Authorization") String authorization, @PathVariable("periodo") EnumPeriodo periodo){
        try {
            List<Caixa> diferencas = this.caixaService.diferencaDosCaixas(authorization, periodo);
            return ResponseEntity.ok().body(diferencas);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }

    //categoria mais vendida.
    @GetMapping("/categoriaMaisVendida/{periodo}")
    public ResponseEntity<?> categoriasMaisVendidas(@RequestHeader("Authorization") String authorization, @PathVariable("periodo") EnumPeriodo periodo){
        try {
            List<CategoriasMaisVendidaDTO> listaCategorias = this.serviceDashboardVendas.categoriaMaisVendida(authorization, periodo);
            return ResponseEntity.ok().body(listaCategorias);
            
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
            
        }

    }
    @GetMapping("/quantidadeVendasPeriodo/{periodo}")
    public ResponseEntity<?> quantidadeVendasPeriodo(
            @RequestHeader("Authorization")String authorization, 
            @PathVariable("periodo") EnumPeriodo periodo
    ) {
        try {
            Integer quantidade = this.serviceDashboardVendas.quantidadeVendasPeriodo(authorization, periodo);

            return ResponseEntity.ok(quantidade);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: " + e.getMessage());
        }
    }

    @GetMapping("/filtrarFormaPagemento/{periodo}")
    public ResponseEntity<?> filtrarFormaPagemento(@RequestHeader("Authorization") String authorization, @RequestParam FormaPagamentoEnum formaPagamento, @PathVariable("periodo") EnumPeriodo periodo){
        try {
            List<DTOResumoFormaPagamento> resumo = this.serviceDashboardVendas.filtroFormaDePagamentoEPeriodo(authorization, periodo, formaPagamento);
            return ResponseEntity.ok().body(resumo);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }

    }




    
}
