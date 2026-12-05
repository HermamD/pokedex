
// ========================================
// 01. CADASTRO DOS POKÉMON
// ========================================

const pokemons = [
    {
        numero: "384",
        nome: "Mega Rayquaza",
        classe: "rayquaza",
        shiny: true,
        gif: "ani-shiny/rayquaza-mega.gif",
        tipo: "Dragão / Voador",
        atributos: {
            "HP": 105,
            "Ataque": 180,
            "Defesa": 100,
            "Ataque Especial": 180,
            "Defesa Especial": 100,
            "Velocidade": 115
        }
    },
    {
        numero: "658",
        nome: "Ash-Greninja",
        classe: "greninja",
        gif: "ani/greninja-ash.gif",
        tipo: "Água / Sombrio",
        atributos: {
            "HP": 72,
            "Ataque": 145,
            "Defesa": 67,
            "Ataque Especial": 153,
            "Defesa Especial": 71,
            "Velocidade": 132
        }
    },
    {
        numero: "006",
        nome: "Mega Charizard X",
        classe: "charizard",
        gif: "ani/charizard-megax.gif",
        tipo: "Fogo / Dragão",
        atributos: {
            "HP": 78,
            "Ataque": 130,
            "Defesa": 111,
            "Ataque Especial": 130,
            "Defesa Especial": 85,
            "Velocidade": 100
        }
    },
    {
        numero: "094",
        nome: "Gengar",
        classe: "gengar",
        gif: "ani/gengar.gif",
        tipo: "Fantasma / Veneno",
        atributos: {
            "HP": 60,
            "Ataque": 65,
            "Defesa": 60,
            "Ataque Especial": 130,
            "Defesa Especial": 75,
            "Velocidade": 110
        }
    },
    {
        numero: "448",
        nome: "Mega Lucario",
        classe: "lucario",
        gif: "ani/lucario-mega.gif",
        tipo: "Lutador / Aço",
        atributos: {
            "HP": 70,
            "Ataque": 145,
            "Defesa": 88,
            "Ataque Especial": 140,
            "Defesa Especial": 70,
            "Velocidade": 112
        }
    }
];


// ========================================
// 02. CONFIGURAÇÕES GERAIS
// ATUALIZADO: Conexão com o novo HTML
// ========================================

const pokedex = document.getElementById("pokedex");

const botaoReiniciar = document.getElementById("replay");

const statusAnimacao = document.getElementById("motion-status");

const enderecoSprites =
    "https://play.pokemonshowdown.com/sprites/";

const atributoMaximo = 255;

const duracaoAnimacao = 2200;

const movimentoReduzido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// ========================================
// 03. CRIAÇÃO DOS ATRIBUTOS
// ========================================

function criarAtributos(atributos) {

    let resultado = "";

    for (const nome in atributos) {

        const valor = atributos[nome];

        resultado += `
            <div class="stat">

                <div class="stat-info">

                    <span>${nome}</span>

                    <span class="stat-value"
                          data-value="${valor}">
                        0
                    </span>

                </div>

                <div class="stat-bar">

                    <div class="stat-fill"></div>

                </div>

            </div>
        `;
    }

    return resultado;
}


// ========================================
// 04. CRIAÇÃO DOS CARDS
// ========================================

function criarCard(pokemon) {

    return `
        <article class="pokemon-card ${pokemon.classe}"
                 tabindex="0">

            <div class="card-top">

                <span>#${pokemon.numero}</span>

                ${
                    pokemon.shiny
                    ? '<span class="shiny">✦ SHINY</span>'
                    : ''
                }

            </div>

            <div class="pokemon-image">

                <img
                    src="${enderecoSprites}${pokemon.gif}"
                    alt="${pokemon.nome}"
                >

            </div>

            <h2>${pokemon.nome}</h2>

            <p>${pokemon.tipo}</p>

            <div class="stats">

                ${criarAtributos(pokemon.atributos)}

            </div>

        </article>
    `;
}


// ========================================
// 05. CONTROLE DAS ANIMAÇÕES
// NOVO: Controle individual dos cards
// ========================================

const animacoes = new WeakMap();

function animarAtributos(card, forcarAnimacao = false) {

    const valores = card.querySelectorAll(".stat-value");

    const barras = card.querySelectorAll(".stat-fill");


    // Cancela uma animação anterior.

    if (animacoes.has(card)) {

        cancelAnimationFrame(animacoes.get(card));

        animacoes.delete(card);

    }


    // Respeita a preferência de acessibilidade
    // quando a animação não foi solicitada manualmente.

    if (movimentoReduzido.matches && !forcarAnimacao) {

        valores.forEach((elemento, indice) => {

            const valorFinal = Number(elemento.dataset.value);

            elemento.textContent = valorFinal;

            barras[indice].style.width =
                (valorFinal / atributoMaximo * 100) + "%";

        });

        return;

    }


    // Reinicia os números e as barras.

    valores.forEach((elemento, indice) => {

        elemento.textContent = "0";

        barras[indice].style.width = "0%";

    });


    let inicio = null;


    // Atualização de cada quadro da animação.

    function atualizar(tempoAtual) {

        if (inicio === null) {

            inicio = tempoAtual;

        }

        const tempoDecorrido = tempoAtual - inicio;

        const progresso = Math.min(
            tempoDecorrido / duracaoAnimacao,
            1
        );


        // Suaviza o movimento.

        const suavizacao =
            1 - Math.pow(1 - progresso, 2);


        // Atualiza todos os atributos.

        valores.forEach((elemento, indice) => {

            const valorFinal = Number(
                elemento.dataset.value
            );

            const valorAtual = Math.round(
                valorFinal * suavizacao
            );

            const larguraFinal =
                (valorFinal / atributoMaximo) * 100;


            // Atualiza o número.

            elemento.textContent = valorAtual;


            // Atualiza a largura da barra.

            barras[indice].style.width =
                (larguraFinal * suavizacao) + "%";

        });


        // Continua até completar a animação.

        if (progresso < 1) {

            animacoes.set(
                card,
                requestAnimationFrame(atualizar)
            );

        } else {

            animacoes.delete(card);

        }

    }


    // Inicia a animação.

    animacoes.set(
        card,
        requestAnimationFrame(atualizar)
    );

}


// ========================================
// 06. REINICIAR TODAS AS ANIMAÇÕES
// NOVO: Função do botão principal
// ========================================

function reiniciarAnimacoes() {

    const cards = document.querySelectorAll(
        ".pokemon-card"
    );

    cards.forEach(card => {

        animarAtributos(card, true);

    });

    statusAnimacao.textContent =
        "Animações iniciadas manualmente.";

}


// ========================================
// 07. DIAGNÓSTICO DAS ANIMAÇÕES
// NOVO: Identificação de movimento reduzido
// ========================================

function verificarAnimacoes() {

    if (movimentoReduzido.matches) {

        statusAnimacao.textContent =
            "Movimento reduzido ativo. Clique no botão para animar.";

    } else {

        statusAnimacao.textContent =
            "Animações automáticas habilitadas.";

    }

}


// ========================================
// 08. RENDERIZAÇÃO DA POKÉDEX
// ========================================

function renderizarPokedex() {

    // Cancela animações dos cards anteriores.

    pokedex.querySelectorAll(".pokemon-card")
        .forEach(card => {

            if (animacoes.has(card)) {

                cancelAnimationFrame(animacoes.get(card));

                animacoes.delete(card);

            }

        });


    // Gera todos os cards.

    pokedex.innerHTML = pokemons
        .map(criarCard)
        .join("");


    const cards = pokedex.querySelectorAll(
        ".pokemon-card"
    );


    cards.forEach(card => {

        // Animação inicial.

        animarAtributos(card);


        // Reinicia ao clicar no card.

        card.addEventListener("click", () => {

            animarAtributos(card, true);

        });


        // Reinicia utilizando o teclado.

        card.addEventListener("keydown", evento => {

            if (
                evento.key === "Enter" ||
                evento.key === " "
            ) {

                evento.preventDefault();

                animarAtributos(card, true);

            }

        });

    });

}


// ========================================
// 09. EVENTOS
// NOVO: Conexão com o botão do HTML
// ========================================

botaoReiniciar.addEventListener(
    "click",
    reiniciarAnimacoes
);

movimentoReduzido.addEventListener("change", () => {

    verificarAnimacoes();

    renderizarPokedex();

});


// ========================================
// 10. INICIALIZAÇÃO DA APLICAÇÃO
// ========================================

verificarAnimacoes();

renderizarPokedex();

console.log("Pokédex iniciada com sucesso!");

console.log("Pokémon cadastrados:", pokemons.length);

console.log(
    "Movimento reduzido:",
    movimentoReduzido.matches
);
