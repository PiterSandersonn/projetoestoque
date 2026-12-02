package com.example.projetoestoque.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.projetoestoque.ConfigSenha.JwtService;
import com.example.projetoestoque.DTOVenda.MovimentacaoEstoqueDTO;
import com.example.projetoestoque.Enum.EnumPeriodo;
import com.example.projetoestoque.Models.MovimentacaoEstoque;
import com.example.projetoestoque.Services.MovimentacaoEstoqueService;
import org.springframework.web.bind.annotation.CrossOrigin;






@RestController
@CrossOrigin(origins = "*")
public class MovimentacaoController {
    @Autowired 
    private MovimentacaoEstoqueService movimentacaoService;

    @Autowired 
    private JwtService jwtService;


    //Entrada de produtos nao cadastrados.
    @PostMapping("/entradaProdutos")
    public ResponseEntity<?> entradaProduto(@RequestHeader("Authorization") String authorization, @RequestBody MovimentacaoEstoqueDTO dto ){
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.movimentacaoCadastroEstoque(token, dto.getProdutos());
            return ResponseEntity.ok().body("Produtos atualizados com sucesso!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        } 
    }

    //Atualizacao de produtos ja cadastrados.
    @PostMapping("/atualizacaoProdutos")
    public ResponseEntity<?> atualizacaoProdutos(@RequestHeader("Authorization") String authorization, @RequestBody MovimentacaoEstoqueDTO dto) {
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.movimentacaoEstoqueEntrada(token, dto.getProdutos());
            return ResponseEntity.ok().body("Atualizacao de produtos feita com sucesso.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }
    
    //saida de produtos
    @PostMapping("/saidaProdutos")
    public ResponseEntity<?> saidaProdutos(@RequestHeader("Authorization") String authorization,@RequestParam(value = "funcionarioId",required = false) Long funcionarioId, @RequestBody MovimentacaoEstoqueDTO dto) {
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.saidaEstoque(token,funcionarioId, dto.getProdutos());
            return ResponseEntity.ok().body("Saida de produtos ok.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }
    

    //cancelamento
    @PostMapping("/cancelamentoProdutos")
    public ResponseEntity<?> cancelamentoProdutos(@RequestHeader("Authorization") String authorization, @RequestBody MovimentacaoEstoqueDTO dto, @RequestParam(value = "funcionarioId",required = false) Long funcionarioId) {
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.cancelamentoEstoque(token,funcionarioId, dto.getProdutos());
            return ResponseEntity.ok().body("Cancelamento feito com sucesso!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }


    //perda
    @PostMapping("/perdaProdutos")
    public ResponseEntity<?> perdaProdutos(@RequestHeader("Authorization") String authorization, @RequestBody MovimentacaoEstoqueDTO dto, @RequestParam(value = "funcionarioId" ,required = false) Long funcionarioId) {
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.perdaEstoque(token,funcionarioId, dto.getProdutos());
            return ResponseEntity.ok().body("Perdas cadastradas com sucesso!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }

    //Devolucao
    @PostMapping("/devolucaoProdutos")
    public ResponseEntity<?> devolucaoProdutos(@RequestHeader("Authorization") String authorization,  @RequestBody MovimentacaoEstoqueDTO dto, @RequestParam(value = "funcionarioId",required = false) Long funcionarioId){
        try {
            String token = this.jwtService.extrairToken(authorization);
            this.movimentacaoService.devolucaoEstoque(token,funcionarioId, dto.getProdutos());
            return ResponseEntity.ok().body("Devolucao feita com sucesso!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }

    @GetMapping("/todasMovimentacoes")
    public ResponseEntity<?> retornandoTodasMovimentacoes(@RequestHeader("Authorization") String authorization) {
       try {
            String token = this.jwtService.extrairToken(authorization);
           List<MovimentacaoEstoque> movimentacoes = this.movimentacaoService.retornoMovimentacao(token);
           return ResponseEntity.ok().body(movimentacoes);
       } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
       }
    }

    @GetMapping("/MovimentacoesPorPeriodo/{periodo}")
    public ResponseEntity<?> retornandoMovimentacoesPorPeriodo(@PathVariable("periodo") EnumPeriodo periodo, @RequestHeader("Authorization") String authorization){
        try {
            String token = this.jwtService.extrairToken(authorization);
            List<MovimentacaoEstoque> listaMovimentacoes = this.movimentacaoService.retornandoMovimentacoesPorPeriodo(token, periodo);
            return ResponseEntity.ok().body(listaMovimentacoes);
            
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());            
        }

    }

    
    
    
}
