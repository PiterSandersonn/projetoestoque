package com.example.projetoestoque.Services;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.projetoestoque.Enum.EnumPeriodo;
import com.example.projetoestoque.Enum.TipoMovimentacao;
import com.example.projetoestoque.Enum.TipoUsuarioEnum;
import com.example.projetoestoque.Models.Funcionario;
import com.example.projetoestoque.Models.MovimentacaoEstoque;
import com.example.projetoestoque.Models.Produto;
import com.example.projetoestoque.Models.User;
import com.example.projetoestoque.Repository.Funcionariorepository;
import com.example.projetoestoque.Repository.MovimentacaoRepository;
import com.example.projetoestoque.Repository.ProdutoRepository;

import com.example.projetoestoque.ConfigSenha.JwtService;

import jakarta.transaction.Transactional;

@Service
@Transactional 
public class MovimentacaoEstoqueService {

     @Autowired 
     private UserService userService;

     @Autowired
     private Funcionariorepository funcionarioRepository;


     @Autowired 
     private MovimentacaoRepository movimentacaoRepository;

     @Autowired 
     private ProdutoRepository produtoRepository;

     @Autowired 
     private ProdutoService produtoService;
    
     @Autowired 
     private JwtService jwtService;

     //Movimentacao entrada/ Cadastro de produtos inexistentes.
     public void movimentacaoCadastroEstoque(String token, List<Produto> produtos){
        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }

        if(produtos == null|| produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser vazia.");  
        }

        for(Produto produto: produtos){
            
            if (produto == null) {
                throw new RuntimeException("Produto nao pode ser nulo.");
            }
            if(produto.getNome() == null || produto.getNome().isEmpty()){
                throw new RuntimeException("Nome do produto nao pode ser nulo nem vazio."+produto.getNome());
            }

            if(produto.getQuantidade() == null|| produto.getQuantidade().compareTo(BigDecimal.ZERO) < 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem inferior a zero."+produto.getNome());
            }

            if(produto.getCategoria() == null){
                throw new RuntimeException("Categoria do produto nao pode ser nula. "+produto.getNome());
            }

            if(produto.getValor() == null || produto.getValor().signum() <= 0){
                throw new RuntimeException("Valor do produto nao pode ser nulo, nem inferior a zero"+produto.getNome());
            }

            this.produtoService.createProduto(produto, usuario.getId());
    }
    }

    public void movimentacaoEstoqueEntrada(String token, List<Produto> produtos){
        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }

        if(produtos == null|| produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser nula.");  
        }

        for(Produto produto: produtos){
            if (produto == null || produto.getId() == null) {
                throw new RuntimeException("Todos os produtos devem possuir um id.");
            }
            Produto item = this.produtoRepository.findById(produto.getId()).orElseThrow(()-> new RuntimeException("Esse produto nao existe no banco de dados: "+ produto.getNome()));
            
            MovimentacaoEstoque novaMovimentacao = new MovimentacaoEstoque();

            novaMovimentacao.setProduto(item);

            if(produto.getQuantidade() == null|| BigDecimal.ZERO.compareTo(produto.getQuantidade()) > 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem inferior a zero."+ produto.getNome());
            }
            if(item.getQuantidade() == null){
                throw new RuntimeException("Item cadastrado no banco esta com quantidade nula: "+item.getNome());
            }
            novaMovimentacao.setEstoqueAnterior(item.getQuantidade());
            novaMovimentacao.setEstoquePosterior(item.getQuantidade().add(produto.getQuantidade()));
            novaMovimentacao.setNomeResponsavel(usuario.getName());;
            item.setQuantidade(item.getQuantidade().add(produto.getQuantidade()));
            novaMovimentacao.setMovimentacao(TipoMovimentacao.ENTRADA);
            novaMovimentacao.setDataHora(LocalDateTime.now());
            this.produtoRepository.save(item);
            this.movimentacaoRepository.save(novaMovimentacao);
        }

    }

    //SAIDA
    public void saidaEstoque(String token, Long funcionarioId, List<Produto> produtos){
        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }

        if(produtos == null|| produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser nula.");  
        }

        for(Produto produto: produtos){

            if (produto == null || produto.getId() == null) {
                throw new RuntimeException("Todos os produtos devem possuir um id.");
            }
            Produto item = this.produtoRepository.findById(produto.getId()).orElseThrow(()-> new RuntimeException("Esse produto nao existe no banco de dados: "+ produto.getNome()));
            MovimentacaoEstoque novaMovimentacao = new MovimentacaoEstoque();

            novaMovimentacao.setProduto(item);

            if(produto.getQuantidade() == null|| BigDecimal.ZERO.compareTo(produto.getQuantidade()) > 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem in derio a zero."+ produto.getNome());
            }
            if(item.getQuantidade() == null){
                throw new RuntimeException("Item cadastrado no banco esta com quantidade nula: "+item.getNome());
            }
            if (produto.getQuantidade().compareTo(item.getQuantidade()) > 0) {
               throw new RuntimeException("A quantidade de produtos no estoque 'e insuficente a quantidade da saida."); 
            }

            String nomeResponsavel = null;
            
            if(funcionarioId != null){
                Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));
                nomeResponsavel = funcionario.getNome();
            }else{
                nomeResponsavel = usuario.getName();
            }

            novaMovimentacao.setEstoqueAnterior(item.getQuantidade());
            novaMovimentacao.setEstoquePosterior(item.getQuantidade().subtract(produto.getQuantidade()));
            novaMovimentacao.setNomeResponsavel(nomeResponsavel);
            item.setQuantidade(item.getQuantidade().subtract(produto.getQuantidade()));
            novaMovimentacao.setMovimentacao(TipoMovimentacao.SAIDA_VENDA);
            novaMovimentacao.setDataHora(LocalDateTime.now());
            this.produtoRepository.save(item);
            this.movimentacaoRepository.save(novaMovimentacao);
        }
    }

    //CANCELAMENTO,
        public void cancelamentoEstoque(String token, Long funcionarioId, List<Produto> produtos){

        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }


        Long userId = this.jwtService.extrairUserId(token);
        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }

        if(produtos == null|| produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser nula.");  
        }
        for(Produto produto: produtos){

            if (produto == null || produto.getId() == null) {
                throw new RuntimeException("Todos os produtos devem possuir um id.");
            }
            Produto item = this.produtoRepository.findById(produto.getId()).orElseThrow(()-> new RuntimeException("Esse produto nao existe no banco de dados: "+ produto.getNome()));
            MovimentacaoEstoque novaMovimentacao = new MovimentacaoEstoque();

            novaMovimentacao.setProduto(item);

            if(produto.getQuantidade() == null|| BigDecimal.ZERO.compareTo(produto.getQuantidade()) > 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem inferior a zero."+ produto.getNome());
            }
            if(item.getQuantidade() == null){
                throw new RuntimeException("Item cadastrado no banco esta com quantidade nula: "+item.getNome());
            }

            String nomeResponsavel = null;

            if(funcionarioId != null){
                Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));
                nomeResponsavel = funcionario.getNome();
            } else{
                nomeResponsavel = usuario.getName();
            }


            novaMovimentacao.setEstoqueAnterior(item.getQuantidade());
            novaMovimentacao.setEstoquePosterior(item.getQuantidade().add(produto.getQuantidade()));
            novaMovimentacao.setNomeResponsavel(nomeResponsavel);
            item.setQuantidade(item.getQuantidade().add(produto.getQuantidade()));
            novaMovimentacao.setMovimentacao(TipoMovimentacao.CANCELAMENTO);
            novaMovimentacao.setDataHora(LocalDateTime.now());
            this.produtoRepository.save(item);
            this.movimentacaoRepository.save(novaMovimentacao);
        }
    }
    
    //PERDA,
    public void perdaEstoque(String token, Long funcionarioId, List<Produto> produtos){
        if(token == null){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }

        if(produtos == null|| produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser nula.");  
        }


        for(Produto produto: produtos){

            if (produto == null || produto.getId() == null) {
                throw new RuntimeException("Todos os produtos devem possuir um id.");
            }
            Produto item = this.produtoRepository.findById(produto.getId()).orElseThrow(()-> new RuntimeException("Esse produto nao existe no banco de dados: "+ produto.getNome()));
            MovimentacaoEstoque novaMovimentacao = new MovimentacaoEstoque();

            novaMovimentacao.setProduto(item);

            if(produto.getQuantidade() == null|| BigDecimal.ZERO.compareTo(produto.getQuantidade()) > 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem in derio a zero."+ produto.getNome());
            }
            if(item.getQuantidade() == null){
                throw new RuntimeException("Item cadastrado no banco esta com quantidade nula: "+item.getNome());
            }
            if (produto.getQuantidade().compareTo(item.getQuantidade()) > 0) {
               throw new RuntimeException("A quantidade de produtos no estoque 'e insuficente a quantidade da perda. Conte novamente."); 
            }
            
            String nomeResponsavel = null;
            
            if(funcionarioId != null){
                Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));
                nomeResponsavel = funcionario.getNome();
            }else{
                nomeResponsavel = usuario.getName();
            }
            novaMovimentacao.setEstoqueAnterior(item.getQuantidade());
            novaMovimentacao.setEstoquePosterior(item.getQuantidade().subtract(produto.getQuantidade()));
            novaMovimentacao.setNomeResponsavel(nomeResponsavel);
            item.setQuantidade(item.getQuantidade().subtract(produto.getQuantidade()));
            novaMovimentacao.setMovimentacao(TipoMovimentacao.PERDA);
            novaMovimentacao.setDataHora(LocalDateTime.now());
            this.produtoRepository.save(item);
            this.movimentacaoRepository.save(novaMovimentacao);
        }

    }
    //DEVOLUCAO
    public void devolucaoEstoque(String token, Long funcionarioId, List<Produto> produtos){
        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        }
        

        if(produtos == null || produtos.isEmpty()){
            throw new RuntimeException("A lista de produtos nao pode ser nula.");  
        }

        for(Produto produto: produtos){
            if (produto == null || produto.getId() == null) {
                throw new RuntimeException("Todos os produtos devem possuir um id.");
            }
            Produto item = this.produtoRepository.findById(produto.getId()).orElseThrow(()-> new RuntimeException("Esse produto nao existe no banco de dados: "+ produto.getNome()));
            MovimentacaoEstoque novaMovimentacao = new MovimentacaoEstoque();
            novaMovimentacao.setProduto(item);
            
            if(produto.getQuantidade() == null|| BigDecimal.ZERO.compareTo(produto.getQuantidade()) > 0){
                throw new RuntimeException("Quantidade nao pode ser nula nem in derio a zero."+ produto.getNome());
            }
            if(item.getQuantidade() == null){
                throw new RuntimeException("Item cadastrado no banco esta com quantidade nula."+item.getNome());
            }

            String nomeResponsavel = null;
            
            if(funcionarioId != null){
                Funcionario funcionario = this.funcionarioRepository.findById(funcionarioId).orElseThrow(()-> new RuntimeException("Funcionario nao encontrado."));
                nomeResponsavel = funcionario.getNome();
            }else{
                nomeResponsavel = usuario.getName();
            }

            novaMovimentacao.setEstoqueAnterior(item.getQuantidade());
            novaMovimentacao.setEstoquePosterior(item.getQuantidade().add(produto.getQuantidade()));
            novaMovimentacao.setNomeResponsavel(nomeResponsavel);
            item.setQuantidade(item.getQuantidade().add(produto.getQuantidade()) );
            novaMovimentacao.setMovimentacao(TipoMovimentacao.DEVOLUCAO);
            novaMovimentacao.setDataHora(LocalDateTime.now());
            this.produtoRepository.save(item);
            this.movimentacaoRepository.save(novaMovimentacao);

        }
    }

    //TODAS MOVIMENTACOES.
    public List<MovimentacaoEstoque> retornoMovimentacao(String token){
        if(token == null ){
            throw new RuntimeException("token nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);// aqui ja vamos retornar erro do service tambem.

        if(usuario.getTipoUsuario() != TipoUsuarioEnum.ADMIN){
            throw new RuntimeException("Somente administrados podem atualizar produtos.");
        } 
        

        return this.movimentacaoRepository.findByFuncionario_FuncionarioIdOrderByDataHoraDesc(userId);

    }

    //MOVIMENTACOES POR PRIODOS.
    public List<MovimentacaoEstoque> retornandoMovimentacoesPorPeriodo(String token, EnumPeriodo periodo){
        if(token == null ){
            throw new RuntimeException("userId nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);

        if(periodo == null){
            throw new RuntimeException("Periodo nao pode ser nulo.");
        }

        LocalDateTime dataescolhida;

        switch (periodo) {
            case DIA:
                dataescolhida = LocalDateTime.now().toLocalDate().atStartOfDay();
                break;
        
            case SEMANA:
                dataescolhida = LocalDateTime.now().with(DayOfWeek.MONDAY);
                break;
            case MES:
                dataescolhida = LocalDateTime.now().withDayOfMonth(1);
                break;
            default:
                throw new RuntimeException("Ocorreu um erro ao receber a data.");
        }

        return this.movimentacaoRepository.findByFuncionario_FuncionarioIdAndDataHoraBetweenOrderByDataHoraDesc(usuario.getId(), dataescolhida,LocalDateTime.now());
    }

    public List<MovimentacaoEstoque> retornandoTodasMovimentacoes(String token){
        if(token == null ){
            throw new RuntimeException("userId nao pode ser nulo.");
        }

        Long userId = this.jwtService.extrairUserId(token);

        User usuario = this.userService.findBy(userId);

        return this.movimentacaoRepository.findByFuncionario_FuncionarioIdOrderByDataHoraDesc(usuario.getId());

    }

   }
