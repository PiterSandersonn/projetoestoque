package com.example.projetoestoque.Services;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.projetoestoque.DTOVenda.CaixaFecharDTO;
import com.example.projetoestoque.Enum.EnumPeriodo;
import com.example.projetoestoque.Enum.FormaPagamentoEnum;
import com.example.projetoestoque.Enum.StatusCaixa;
import com.example.projetoestoque.Enum.StatusEnum;
import com.example.projetoestoque.Enum.TipoUsuarioEnum;
import com.example.projetoestoque.Models.Caixa;
import com.example.projetoestoque.Models.Funcionario;
import com.example.projetoestoque.Models.User;
import com.example.projetoestoque.Repository.CaixaRepository;
import com.example.projetoestoque.Repository.Funcionariorepository;
import com.example.projetoestoque.Repository.VendaRepository;
import com.example.projetoestoque.ExceptionUserIdError.ExceptionUserId;

import jakarta.transaction.Transactional;

@Service 
public class CaixaService {
    @Autowired
    private Funcionariorepository funcionarioRepository;

    @Autowired 
    private CaixaRepository caixaRepository;

    @Autowired 
    private VendaRepository vendaRepository;

    @Autowired 
    private UserService userService;

    // Abrir caixa
    @Transactional
    public Caixa abrirCaixa(BigDecimal valor, Long funcionarioId){
        if(funcionarioId == null){
            throw new ExceptionUserId();
        }
        Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado.")); // so para depois eu assinar que ele 'e o responsavel pela venda.
        
        if(valor == null || valor.compareTo(BigDecimal.ZERO) < 0){
            throw new RuntimeException("Valor nao pode ser vazio e precisa ser maiorou igual que zero.");
        }
        if(this.caixaRepository.findByFuncionario_FuncionarioIdAndStatus(funcionario.getFuncionarioId(), StatusCaixa.ABERTO).isPresent()){
            throw new RuntimeException("Esse usuario ja possui um caixa aberto.");
        }
        Caixa caixa = new Caixa();
        caixa.setValorInicial(valor);
        caixa.setHorarioAbertura(LocalDateTime.now()); // O horario exato do computador hospedeiro.
        caixa.setStatus(StatusCaixa.ABERTO);
        caixa.setFuncionarioNome(funcionario.getNome());
        caixa.setFuncionario(funcionario);; // Aqui estamos assinando quem 'e o usuario resposavel pela venda.
        return this.caixaRepository.save(caixa);

    }

    @Transactional 
    public Caixa fecharCaixa(CaixaFecharDTO dto, Long caixaId, Long funcionarioId){
        if(caixaId == null){
            throw new RuntimeException("O id do caixa nao foi informado.");
        }
        if(dto == null){
            throw new RuntimeException("Os dados do fechamento nao foram informado.");

        }
        if(funcionarioId == null){
            throw new RuntimeException("Id do funcionario nao pode ser nulo.");
        }
        if(dto.getValorInformado() == null || dto.getValorInformado().compareTo(BigDecimal.ZERO) < 0){
            throw new RuntimeException("Valor do caixa nao pode ser negativo.");
        }
        Caixa newCaixa = this.caixaRepository.findById(caixaId).orElseThrow(()->new RuntimeException("Caixa nao existente."));

        if(newCaixa.getStatus() != StatusCaixa.ABERTO){
            throw new RuntimeException("Esse caixa ja esta fechado: "+ newCaixa.getHorarioFechamento()+ "<-- Essa foi a data e hora.");
        }

        Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));
        
        BigDecimal totalDinheiro = this.vendaRepository.somarVendasDoCaixa(newCaixa.getId(), FormaPagamentoEnum.DINHEIRO, StatusEnum.PAGO);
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
        newCaixa.setFuncionarioNome(funcionario.getNome());

        return this.caixaRepository.save(newCaixa);

    }

    public Caixa bucarCaixaAberto(Long funcionarioId){
        if(funcionarioId == null){
            throw new ExceptionUserId();
        }
        Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));

        return this.caixaRepository.findByFuncionario_FuncionarioIdAndStatus(funcionario.getFuncionarioId(), StatusCaixa.ABERTO).orElseThrow(()-> new RuntimeException("Esse usuario nao possui caixa aberto."));
            
        }



    
    public List<Caixa> diferencaDosCaixas(Long userId, EnumPeriodo periodo){
        if(userId == null){
            throw new ExceptionUserId();
        }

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

        return this.caixaRepository.buscarDiferencasDoPeriodo(userId, dataEscolhida.atStartOfDay(), LocalDateTime.now());
    }    
}
  
