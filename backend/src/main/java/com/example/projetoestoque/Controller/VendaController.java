package com.example.projetoestoque.Controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.example.projetoestoque.DTOVenda.DadosDTO;
import com.example.projetoestoque.Models.Venda;
import com.example.projetoestoque.Services.VendaService;
import com.example.projetoestoque.DTOVenda.CancelarVendaDTO;

import jakarta.validation.Valid;


@RestController 
@CrossOrigin(origins = "*")
public class VendaController {
    @Autowired 
    private VendaService vendaService;

    //Aqui criamos e ja retornamos a venda. 
    @PostMapping("/createVenda/")
    public ResponseEntity<?> createVenda(@RequestHeader("Authorization") String authorization,  @Valid @RequestBody DadosDTO dados) {
        try {
            Venda newVenda = this.vendaService.createVenda(dados, authorization);
            return ResponseEntity.ok().body(newVenda);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("cancelarVenda/")
    public ResponseEntity<?> cancelarVenda( @RequestHeader("Authorization") String authorization, @RequestBody CancelarVendaDTO dados){
        try {
            Venda vendaCancelada = this.vendaService.cancelarVenda(dados, authorization);
            return ResponseEntity.ok().body(vendaCancelada);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro: "+e.getMessage());
        }
    }
    
}
