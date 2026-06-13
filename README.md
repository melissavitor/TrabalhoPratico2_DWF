# 🎵 Meltify

> Plataforma musical para descobrir artistas, favoritar e gerenciar conteúdo.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat&logo=bootstrap&logoColor=white)
![JSON Server](https://img.shields.io/badge/JSON_Server-000000?style=flat&logo=json&logoColor=white)

---

## Sobre o projeto

O Meltify é uma plataforma musical desenvolvida como projeto acadêmico. Evoluindo em relação ao TP1, o sistema agora conta com backend simulado via JSON Server, autenticação com sessionStorage, sistema de favoritos e CRUD completo de artistas para administradores.

Todo o conteúdo é gerado dinamicamente via JavaScript a partir de uma API REST local, com busca em tempo real e visualização avançada de dados.

---

## Páginas

**`login.html` — Login e Cadastro**
- Alternância entre formulário de login e cadastro via abas
- Autenticação consultando o JSON Server
- Novo usuário cadastrado com perfil comum
- Redirecionamento automático após login

**`index.html` — Home**
- Carrossel com artistas em destaque (buscados do servidor)
- Grid com todos os artistas e busca em tempo real
- Botão de favoritar/desfavoritar nos cards (usuários logados)
- Gráfico de barras com streams por artista — clicável para detalhes
- Seção de informações da autora

**`detalhes.html` — Detalhes do Artista**
- Informações gerais: nome, gênero, país, seguidores, streams e descrição
- Botão de favoritar/desfavoritar na página de detalhes
- Grid de álbuns associados ao artista

**`favoritos.html` — Meus Favoritos**
- Lista de artistas favoritados pelo usuário logado
- Remoção de favoritos com animação
- Acesso restrito a usuários autenticados

**`cadastro_itens.html` — Gerenciar Artistas**
- Formulário para adicionar novos artistas
- Tabela com todos os artistas cadastrados
- Edição e exclusão de artistas
- Acesso restrito a administradores

---

## Tecnologias

- HTML5 semântico
- CSS3 com variáveis e responsividade
- JavaScript vanilla com `async/await` e `fetch`
- Bootstrap 5 (grid, carrossel e utilitários)
- JSON Server (API REST local)
- Chart.js (gráfico de streams)
- sessionStorage (autenticação)

---

## Como rodar

**Pré-requisito:** Node.js instalado ([nodejs.org](https://nodejs.org))

```bash
# Instalar dependências
npm install

# Iniciar o JSON Server
npm start
```

Depois abra o `public/index.html` com o Live Server do VS Code.

O servidor roda em `http://localhost:3000` e expõe as rotas:
- `/artistas` — lista e CRUD de artistas
- `/usuarios` — autenticação e cadastro
- `/favoritos` — favoritos por usuário

---

## Usuários de teste

| Login | Senha | Perfil |
|-------|-------|--------|
| admin | 123 | Administrador |
| user | 123 | Usuário comum |

---

## Autora

**Melissa Silva** — Sistemas de Informação

[![GitHub](https://img.shields.io/badge/GitHub-melissavitor-181717?style=flat&logo=github)](https://github.com/melissavitor)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-melissa--vitor-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/melissa-vitor/)