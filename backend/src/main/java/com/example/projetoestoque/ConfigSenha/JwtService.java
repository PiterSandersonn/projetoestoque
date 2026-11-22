package com.example.projetoestoque.ConfigSenha;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.projetoestoque.Models.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service 
public class JwtService {

    private final SecretKey chaveAssinatura;
    private final Long tempoExpiracao;

    public JwtService(@Value("${app.jwt.secret}") String segredo, @Value("${app.jwt.expiration-ms}") Long expiracao){
        this.chaveAssinatura = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        
        this.tempoExpiracao = expiracao;
    }

    //Gerar token
    public String gerarToken(User usuario){
        Date agora = new Date();
        Date expiracaoTimer = new Date(agora.getTime() + tempoExpiracao);

        return Jwts.builder().subject(String.valueOf(usuario.getId())).claim("userName", usuario.getUserName()).issuedAt(agora).expiration(expiracaoTimer).signWith(chaveAssinatura).compact();

    }

    //filtrar Userid
    public Long extrairUserId(String token){
        Claims claims = Jwts.parser().verifyWith(chaveAssinatura).build().parseSignedClaims(token).getPayload();

        return Long.valueOf(claims.getSubject());

    }

    public Boolean tokenValido(String token, Long userId){
        if(token == null || token.isBlank() || userId == null){
            return false;
        }
        try{
            Long tokenUserId = extrairUserId(token);
            return tokenUserId.equals(userId);
        } catch(Exception error){
            return false;
        }
    }

    public String extrairToken(String authorization){
        if(authorization == null || authorization.isBlank()){
            throw new RuntimeException("token nao pode ser nulo.");
        }
        
        if(!authorization.startsWith("Bearer ")){
            throw new RuntimeException("formato invalido do 'token'. ");
        }
        
        return authorization.substring(7);

    }

    
}
