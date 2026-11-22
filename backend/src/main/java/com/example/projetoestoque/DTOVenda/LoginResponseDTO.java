package com.example.projetoestoque.DTOVenda;

import com.example.projetoestoque.Enum.TipoUsuarioEnum;

public record LoginResponseDTO( 
    String token,
    Long id,
    TipoUsuarioEnum tipoUsuario,
    String userName){};
