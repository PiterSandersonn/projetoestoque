package com.example.projetoestoque.Services;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.projetoestoque.ConfigSenha.JwtService;
import com.example.projetoestoque.DTOVenda.CaixaFecharDTO;
import com.example.projetoestoque.Enum.EnumPeriodo;
import com.example.projetoestoque.Enum.FormaPagamentoEnum;
import com.example.projetoestoque.Enum.StatusCaixa;
import com.example.projetoestoque.Enum.StatusEnum;
import com.example.projetoestoque.Enum.TipoUsuarioEnum;
import com.example.projetoestoque.Models.Caixa;
import com.example.projetoestoque.Models.User;
import com.example.projetoestoque.Repository.CaixaRepository;
import com.example.projetoestoque.Repository.VendaRepository;

import jakarta.transaction.Transactional;

@Service 
public class CaixaService {

    @Autowired 
    private CaixaRepository caixaRepository;

    @Autowired 
    private VendaRepository vendaRepository;

    @Autowired 
    private UserService userService;
    
    @Autowired 
    private JwtService jwtService;


    // Abrir caixa
    @Transactional
    public Caixa abrirCaixa(BigDecimal valor, String authorization){
        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }
        String token = this.jwtService.extrairToken(authorization);

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);
        
        if(valor == null || valor.compareTo(BigDecimal.ZERO) < 0){
            throw new RuntimeException("Valor nao pode ser vazio e precisa ser maiorou igual que zero.");
        }
        if(this.caixaRepository.findByUsuario_UserIdAndStatus(usuario.getId(), StatusCaixa.ABERTO).isPresent()){
            throw new RuntimeException("Esse usuario ja possui um caixa aberto.");
        }

        Caixa caixa = new Caixa();
        caixa.setValorInicial(valor);
        caixa.setHorarioAbertura(LocalDateTime.now()); // O horario exato do computador hospedeiro.
        caixa.setStatus(StatusCaixa.ABERTO);
        caixa.setNome(usuario.getName());
        caixa.setUsuario(usuario);; // Aqui estamos assinando quem 'e o usuario resposavel pela venda.
        return this.caixaRepository.save(caixa);

    }

    @Transactional 
    public Caixa fecharCaixa(CaixaFecharDTO dto, Long caixaId, String authorization){
        if(caixaId == null){
            throw new RuntimeException("O id do caixa nao foi informado.");
        }
        if(dto == null){
            throw new RuntimeException("Os dados do fechamento nao foram informado.");

        }
        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);

        if(dto.getValorInformado() == null || dto.getValorInformado().compareTo(BigDecimal.ZERO) < 0){
            throw new RuntimeException("Valor do caixa nao pode ser negativo.");
        }
        Caixa newCaixa = this.caixaRepository.findById(caixaId).orElseThrow(()->new RuntimeException("Caixa nao existente."));

        if(newCaixa.getStatus() != StatusCaixa.ABERTO){
            throw new RuntimeException("Esse caixa ja esta fechado: "+ newCaixa.getHorarioFechamento()+ "<-- Essa foi a data e hora.");
        }
        
        BigDecimal totalDinheiro = this.vendaRepository.somarVendasDoCaixa(newCaixa.getId(), FormaPagamentoEnum.DINHEIRO, 
        StatusEnum.PAGO);
        if(totalDinheiro == null){
            totalDinheiro = BigDecimal.ZERO;
        }
        BigDecimal valorEsperado = newCaixa.getValorInicial().add(totalDinheiro);

        BigDecimal diferenca = dto.getValorInformado().subtract(valorEsperado);

        newCaixa.setDiferenca(diferenca);
        newCaixa.setValorEsperado(valorEsperado);
        newCaixa.setValorContado(dto.getValorInformado());
        

        newCaixa.setHorarioFechamento(LocalDateTime.now());

        newCaixa.setStatus(StatusCaixa.FECHADO);
        newCaixa.setNome(usuario.getName());

        return this.caixaRepository.save(newCaixa);

    }

    public Caixa bucarCaixaAberto(String authorization){

        String token = this.jwtService.extrairToken(authorization);

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);

        return this.caixaRepository.findByUsuario_UserIdAndStatus(usuario.getId(), StatusCaixa.ABERTO).orElseThrow(()-> new RuntimeException("Nenhum caixa aberto."));
        }

    
    public List<Caixa> diferencaDosCaixas(String authorization, EnumPeriodo periodo){

        String token = this.jwtService.extrairToken(authorization);

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);


        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem ver diferenca de caixa.");
        }

        LocalDate dataEscolhida;
        switch (periodo) {
            case DIA:
                dataEscolhida = LocalDate.now();
                break;
            case SEMANA:
                dataEscolhida = LocalDate.now().with(DayOfWeek.MONDAY);
                break;
            case MES:
                dataEscolhida = LocalDate.now().withDayOfMonth(1);
                break;
            default:
                throw new RuntimeException("Ocorreu um erro ao receber o periodo.");
        }

        return this.caixaRepository.buscarDiferencasDoPeriodo(usuario.getId(), dataEscolhida.atStartOfDay(), LocalDateTime.now());
    }    
}
  
