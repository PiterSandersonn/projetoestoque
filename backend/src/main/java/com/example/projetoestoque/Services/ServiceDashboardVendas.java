package com.example.projetoestoque.Services;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.example.projetoestoque.ConfigSenha.JwtService;
import com.example.projetoestoque.DTOVenda.CategoriasMaisVendidaDTO;
import com.example.projetoestoque.DTOVenda.DTOResumoFormaPagamento;
import com.example.projetoestoque.DTOVenda.EstoqueBaixoDTO;
import com.example.projetoestoque.Models.*;
import com.example.projetoestoque.ExceptionUserIdError.*;
import com.example.projetoestoque.Enum.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.projetoestoque.Repository.ItemVendaRepository;
import com.example.projetoestoque.Repository.ProdutoRepository;
import com.example.projetoestoque.Repository.VendaRepository;

@Service 
public class ServiceDashboardVendas {

    @Autowired 
    private VendaRepository vendaRepository;

    @Autowired 
    private ProdutoRepository produtoRepository;
    
    @Autowired 
    private UserService userService;

    @Autowired 
    private ItemVendaRepository itemVendaRepository;

    @Autowired 
    private JwtService jwtService;




    //total de vendas periodo.
    public BigDecimal totalVendasPeriodo(String authorization, EnumPeriodo periodo){
        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);

        
        if (periodo == null) {
            throw new RuntimeException("Periodo nao pode ser nulo.");
        }
        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados tem acesso a esse canal.");
        }

        LocalDate dataEscolida;

        switch (periodo) {
            case DIA:
                dataEscolida = LocalDate.now();
                break;
            case SEMANA:
                dataEscolida = LocalDate.now().with(DayOfWeek.MONDAY);
                break;
            case MES:
                dataEscolida = LocalDate.now().withDayOfMonth(1);
                break;
            default:
                throw new RuntimeException("Ocorreu um erro ao receber o periodo.");
        }

        LocalDate hoje = LocalDate.now();
        List<Venda> vendas = this.vendaRepository.buscarVendasPorPeriodoEUsuario(dataEscolida, hoje, userId, StatusEnum.PAGO);

        BigDecimal total = BigDecimal.ZERO;

        for(Venda venda : vendas){
            if(venda.getTotal() == null){
                throw new RuntimeException("Valor da venda nao esta cadastrado no banco de dados."+ venda.getId());
            }
            BigDecimal valorVenda = venda.getTotal();
            total = total.add(valorVenda);
        }

        return total;
    }


    //quantidade de vendas por periodo.
    public Integer quantidadeVendasPeriodo(String authorization, EnumPeriodo periodo){

        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }
        
        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);


        if(periodo == null){
            throw new RuntimeException("Periodo nao pode ser nulo.");
        }

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados tem acesso a esse canal.");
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
                throw new RuntimeException("Ocorreu um erro ao receber op periodo.");
        }

        LocalDate hoje = LocalDate.now();

        List<Venda> vendas = this.vendaRepository.buscarVendasPorPeriodoEUsuario(dataEscolhida, hoje, userId, StatusEnum.PAGO);

        Integer quantidadeVendas = vendas.size();

        return quantidadeVendas;

    }



    //Categoria mais vendida.
    public List<CategoriasMaisVendidaDTO> categoriaMaisVendida(String authorization, EnumPeriodo periodo){
        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);

        if(periodo == null){
            throw new RuntimeException("Periodo nao pode ser nulo.");
        }

        LocalDate dataEscolhida;

        switch (periodo) {
            case DIA :
                dataEscolhida = LocalDate.now();
                break;
            case SEMANA:
                dataEscolhida = LocalDate.now().with(DayOfWeek.MONDAY);
                break;
            case MES:
                dataEscolhida = LocalDate.now().withDayOfMonth(1);
                break;
            default:
                throw new RuntimeException("Ocorreun um erro ao receber o periodo.");
        }

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados tem acesso a esse canal.");
        }


        return this.itemVendaRepository.buscarCategoriasMaisVendidas(userId, dataEscolhida, LocalDate.now(), StatusEnum.PAGO);
    }




    //Produtos com estoque inferio a 5.
    public List<EstoqueBaixoDTO> produtosEstoqueBaixo(String authorization){

        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);

        if(userId == null){
            throw new ExceptionUserId();
        }
       
        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados tem acesso a esse canal.");
        }

        List<Produto> produtos =  this.produtoRepository.findByUser_UserIdAndQuantidadeOrderByQuantidadeAsc(usuario.getId(), BigDecimal.valueOf(5));
        List<EstoqueBaixoDTO> listaProdutos = new ArrayList<>();

        for (Produto produto : produtos){
            EstoqueBaixoDTO estoqueBaixo  = new EstoqueBaixoDTO(produto.getNome(), produto.getQuantidade());
            listaProdutos.add(estoqueBaixo);
        }

        return listaProdutos;

    }

    //estoque com 0 produtos.
    public List<EstoqueBaixoDTO> produtosEstoqueZerado(String authorization){
        if(authorization == null){
            throw new RuntimeException("Token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);



        List<Produto> produtos =  this.produtoRepository.findByUser_UserIdAndQuantidadeOrderByQuantidadeAsc(usuario.getId(), BigDecimal.ZERO);
        List<EstoqueBaixoDTO> listaProdutos = new ArrayList<>();

        for (Produto produto : produtos){
            EstoqueBaixoDTO estoqueZerado  = new EstoqueBaixoDTO(produto.getNome(), produto.getQuantidade());
            listaProdutos.add(estoqueZerado);
        }

        return listaProdutos;

    }

    // Failtrar vendas por forma de pagamento.

    public List<DTOResumoFormaPagamento> filtroFormaDePagamentoEPeriodo(String authorization, EnumPeriodo periodo, FormaPagamentoEnum formaPagemento){

        if(periodo == null || formaPagemento == null){
            throw new RuntimeException("Periodo e forma de pagamento nao podem ser nulos.");
        }

        if(authorization == null){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        String token = this.jwtService.extrairToken(authorization);
        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);

        LocalDate hoje = LocalDate.now();
        LocalDate dataInicial;
        LocalDate dataFinal;

        switch (periodo) {
            case DIA:
                dataInicial = hoje;
                dataFinal = hoje;
                break;
            case SEMANA:
                dataInicial = LocalDate.now().with(DayOfWeek.MONDAY);
                dataFinal = hoje;
                break;
            case MES:
                dataInicial = LocalDate.now().withDayOfMonth(1);
                dataFinal = hoje;
                break;
            default:
                throw new RuntimeException("Erro ao calcular periodo.");
        }

        return this.vendaRepository.resumirVendasPorFormaPagamento(dataInicial, dataFinal, usuario.getId(), formaPagemento, StatusEnum.PAGO);




    }


    
}
