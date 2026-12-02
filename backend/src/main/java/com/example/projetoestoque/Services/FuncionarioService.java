package com.example.projetoestoque.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.projetoestoque.Models.Funcionario;
import com.example.projetoestoque.Models.User;
import com.example.projetoestoque.Enum.TipoUsuarioEnum;
import com.example.projetoestoque.Repository.Funcionariorepository;
import com.example.projetoestoque.ConfigSenha.JwtService;
import com.example.projetoestoque.DTOVenda.DTOFuncionario;

import org.springframework.security.crypto.password.PasswordEncoder;


@Service 
public class FuncionarioService {

    @Autowired 
    private UserService userService;

    @Autowired 
    private Funcionariorepository funcionarioRepository;

    @Autowired 
    private JwtService jwtService;

    @Autowired 
    private PasswordEncoder passwordEncoder;
    
    //Craeate funcionario
    public void createFuncionario(String token, Funcionario funcionario){
        if(token == null || funcionario == null){
            throw new RuntimeException("Token e Funcionario nao podem ser nulos.");
        }
        String tokenExtraido = this.jwtService.extrairToken(token);

        Long userId = this.jwtService.extrairUserId(tokenExtraido);

        User usuario = this.userService.findBy(userId);
 
        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administradores podem criar funcionarios.");
        }

        if(funcionario.getLoginFuncionario() == null || funcionario.getLoginFuncionario().isBlank()
            || funcionario.getPasswordFuncionario() == null 
            || funcionario.getPasswordFuncionario().isBlank()
            || funcionario.getNome() == null || funcionario.getNome().isBlank()){
            throw new RuntimeException("Todos os campos devem ser preenchidos.");
        }

        funcionario.setTipo(TipoUsuarioEnum.FUNCIONARIO);
        funcionario.setAtivo(true);
        funcionario.setUsuario(usuario);
        String senha = funcionario.getPasswordFuncionario();
        funcionario.setPasswordFuncionario(passwordEncoder.encode(senha));
        this.funcionarioRepository.save(funcionario);
    }



    public DTOFuncionario findByName(String token, String funcionarioNome){
        if(token == null || funcionarioNome == null){
            throw new RuntimeException("Token e FuncionarioId nao podem ser nulos.");
        }
        String tokenExtraido = this.jwtService.extrairToken(token);
        Long userId = this.jwtService.extrairUserId(tokenExtraido);


        User usuario = this.userService.findBy(userId);


        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administradores podem acessar funcionarios.");
        }

        Funcionario funcionario = this.funcionarioRepository.findByNomeContainingIgnoreCase(funcionarioNome);
    
        DTOFuncionario retorno = new DTOFuncionario();
        retorno.setAtivo(funcionario.getAtivo());
        retorno.setFuncionarioId(funcionario.getFuncionarioId());
        retorno.setNome(funcionario.getNome());
        retorno.setTipo(funcionario.getTipo());

        return retorno;

    }


    //atualizar funcionario

    public void updateFuncionario(String token, Long funcionarioId, Funcionario funcionarioAtualizado){

        if(token == null || funcionarioAtualizado == null || funcionarioId == null){
            throw new RuntimeException("os dados novos e FuncionarioId nao podem ser nulos.");
        }

        String tokenExtraido = this.jwtService.extrairToken(token);


        Long userId = this.jwtService.extrairUserId(tokenExtraido);


        User usuario = this.userService.findBy(userId);

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administradores podem atualizar funcionarios.");
        }

        Long existFuncionario = this.jwtService.extrairUserId(tokenExtraido);

        Funcionario funcionario = this.funcionarioRepository.findById(existFuncionario).orElseThrow(()-> new RuntimeException("Usuario nao existente no banco."));


        if(funcionarioAtualizado.getPasswordFuncionario() != null && !funcionarioAtualizado.getPasswordFuncionario().isBlank()){
            funcionario.setPasswordFuncionario(funcionarioAtualizado.getPasswordFuncionario());
        }
        else{
            throw new RuntimeException("Senha nao pode ser nula ou vazia.");
        }

        String senha = funcionario.getPasswordFuncionario();
        funcionario.setPasswordFuncionario(passwordEncoder.encode(senha));


        this.funcionarioRepository.save(funcionario);
    }

    //desativar funcionario
    public void desativarFuncionario(String token, Long funcionarioId){
        if(token == null || funcionarioId == null){
            throw new RuntimeException("Token e FuncionarioId nao podem ser nulos.");
        }

        String tokenExtraido = this.jwtService.extrairToken(token);

        Long userId = this.jwtService.extrairUserId(tokenExtraido);


        User usuario = this.userService.findBy(userId);

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administradores podem destaivar funcionarios.");
        }

        Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado no banco."));

        if(funcionario.getAtivo() == false){
            throw new RuntimeException("Funcionario ja esta desativado.");
        }

        funcionario.setAtivo(false);

        this.funcionarioRepository.save(funcionario);
    }

    public List<Funcionario> todosFuncionarios(String token){
        if(token == null || token.isBlank()){
            throw new RuntimeException("Token nao pode sre nulo.");
        }

        String tokenExtraido = this.jwtService.extrairToken(token);
        Long userId = this.jwtService.extrairUserId(tokenExtraido);
        User usuario = this.userService.findBy(userId);
        
        // Aqui nao tratamos pq ele so vai retornar uma lista vazia se nao houver funcionarios.
        List<Funcionario> funcionarios = this.funcionarioRepository.findByusuario_UserId(usuario.getId());


        return funcionarios;

    }
}
