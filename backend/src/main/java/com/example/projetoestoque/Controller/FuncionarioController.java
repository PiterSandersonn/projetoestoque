package com.example.projetoestoque.Controller;

import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import com.example.projetoestoque.Services.FuncionarioService;
import com.example.projetoestoque.DTOVenda.DTOFuncionario;
import com.example.projetoestoque.Models.Funcionario;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PatchMapping;

@RestController 
public class FuncionarioController {

    @Autowired
    private FuncionarioService funcionarioService;

    //create
    @PostMapping("/criarFuncionario")
    public ResponseEntity<?> criarFuncionario(@RequestHeader("Authorization") String authorization, @RequestBody Funcionario funcionario){
        try{
            this.funcionarioService.createFuncionario(authorization, funcionario);
            return ResponseEntity.ok().body("Funcionario criado com sucesso.");

        }catch(RuntimeException e){
            return ResponseEntity.badRequest().body("Ocorreu um erro ao criar funcionario: "+e.getMessage());
        }
    
    } 
    //return
    @GetMapping("/buscarFuncionario/{nomeFuncionario}")
    public ResponseEntity<?> buscarFuncionario(@RequestHeader("Authorization")String token, @PathVariable("nomeFuncionario") String nomeFuncionario){
        try {
            DTOFuncionario funcionario = this.funcionarioService.findByName(token, nomeFuncionario);
            return ResponseEntity.ok().body(funcionario);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro ao buscar funcionario: "+e.getMessage());
        }
    }

    @PutMapping("/editarFuncionario/{funcionarioId}")
    public ResponseEntity<?> editarFuncionario(@RequestHeader("Authorization")String token,@PathVariable("funcionarioId") Long funcionarioid, @RequestBody Funcionario novosDados){
        try {
            this.funcionarioService.updateFuncionario(token, funcionarioid, novosDados);
            return ResponseEntity.ok().body("Funcionario modificado com sucesso.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu um erro ao editar funcionario: "+e.getMessage());
        }
    }

    //delete.
    @PatchMapping("/desativarFuncionario/{funcionarioId}")
    public ResponseEntity<?> desativarFuncionario(@RequestHeader("Authorization") String token,@PathVariable("funcionarioId") Long funcionarioId){
        try {
            this.funcionarioService.desativarFuncionario(token, funcionarioId);
            return ResponseEntity.ok().body("Funcionario desativado com sucesso.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Ocorreu o seguinte erro ao tentar desativar o funcionario: "+e.getMessage());
        }

    }

    @GetMapping("/buscarFuncionarios")
    public ResponseEntity<?> buscarFuncionarios(@RequestHeader("Authorization") String authorization){
        try {
            List<Funcionario> listaFuncionarios = this.funcionarioService.todosFuncionarios(authorization);
            return ResponseEntity.ok(listaFuncionarios);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Ocorre um erro: "+e.getMessage());
        }

    }

    
    
    


    
}
