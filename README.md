# 👾 Digimon RPG — Digital Battle Tower

Um jogo de batalha por turnos desenvolvido com tecnologias web puras (**HTML5**, **CSS3** e **JavaScript**). O projeto simula combates estratégicos entre Digimons, apresentando um sistema de equipe e um modo campanha progressivo em estilo "Torre de Batalha".

---



## 🚀 Funcionalidades

- **Modo Casual (Jogar):** Combate clássico 3 contra 3. Escolha seu trio e enfrente uma inteligência artificial que seleciona Digimons aleatórios.
- **Modo Campanha (A Torre):** Desafio progressivo onde o seu trio enfrenta chefes poderosos em sequência (3 contra 1).
- **Boss Battles:** Chefes com atributos escalonados e HP aumentado para proporcionar um desafio de alto nível.
- **Mecânicas de Combate:**
    - **Ataque Base:** Dano calculado com base nos atributos de ATK e DEF.
    - **Defesa:** Reduz drasticamente o dano recebido no próximo turno.
    - **Especial:** Habilidades únicas com *cooldown* (tempo de recarga) e animações de log.
- **Interface Retro:** Estética inspirada em terminais digitais e consoles clássicos com efeitos de *scanlines* e animações CSS.

---

## 🕹️ Como Jogar

1.  **Menu Principal:** Selecione `JOGAR` para uma partida rápida ou `CAMPANHA` para subir a torre.
2.  **Seleção de Equipe:** Clique nos cards dos Digimons para montar seu trio (Agumon, Gabumon, Patamon, etc.).
3.  **Campo de Batalha:**
    - No seu turno, escolha entre as ações no painel inferior.
    - Monitore o HP e os turnos de recarga do seu Especial.
    - Se um Digimon for derrotado, o painel de troca aparecerá automaticamente.
4.  **Objetivo da Campanha:** Derrote todos os chefes até chegar ao lendário **Cyberdramon**.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estrutura semântica das telas e arena de combate.
- **CSS3:** Design responsivo, variáveis de cor nativas, animações de combate e efeitos visuais (*glow*, *scanlines*).
- **JavaScript (ES6+):** Motor do jogo, lógica de turnos, IA da CPU e manipulação dinâmica de DOM.

---

## 📂 Estrutura de Arquivos

```text
/
├── index.html      # Estrutura das telas (Intro, Seleção, Batalha, Resultado)
├── style.css       # Estilização visual e animações retro
├── script.js       # Banco de dados dos Digimons e lógica do motor de jogo
└── img/            # Ativos visuais (Sprites .png dos Digimons)