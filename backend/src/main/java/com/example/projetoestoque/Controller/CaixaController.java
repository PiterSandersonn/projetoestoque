package com.example.projetoestoque.Controller;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.projetoestoque.DTOVenda.CaixaFecharDTO;
import com.example.projetoestoque.Models.Caixa;
import com.example.projetoestoque.Services.CaixaService;

import jakarta.validation.Valid;




@RestController
@CrossOrigin(origins = "*")
public class CaixaController {
    @Autowired 
    private CaixaService caixaService;

    //endpoint de abertura.
    @PostMapping("/AberturaCaixa")
    public ResponseEntity<?> AberturaCaixa(@RequestParam BigDecimal valor, @RequestHeader("Authorization") String authorization){
        try {
            Caixa caixa = this.caixaService.abrirCaixa(valor, authorization);
            return ResponseEntity.ok().body(caixa);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }
    
    @PutMapping("/fechamentoCaixa/{caixaId}")
    public ResponseEntity<?> fechamentoCaixa(@PathVariable Long caixaId, @RequestHeader("Authorization") String authorization, @Valid @RequestBody CaixaFecharDTO dto) {
        try {
            Caixa caixa = this.caixaService.fecharCaixa(dto, caixaId, authorization);
            return ResponseEntity.ok().body(caixa);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }
    @GetMapping("/buscarCaixaAberto")
    public ResponseEntity<?> caixaAberto(@RequestHeader("Authorization") String authorization) {
        try {
            Caixa caixa = this.caixaService.bucarCaixaAberto(authorization);
            return ResponseEntity.ok().body(caixa);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }

}