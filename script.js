const socket = new WebSocket("ws://192.168.1.15:3000");

let jogador = "X";
let meuTurno = false;
let tabuleiro = ["", "", "", "", "", "", "", "", ""];
let jogoAcabou = false;

const casas = document.querySelectorAll(".tabuleiro div");
const status = document.getElementById("status");
const botao = document.getElementById("reiniciar");
const som = document.getElementById("clickSound");

// status inicial
status.innerText = "Conectando...";

// conexão
socket.onopen = () => {
  console.log("Conectado!");

  if (!window.playerCount) {
    jogador = "X";
    meuTurno = true;
    status.innerText = "Você é X (sua vez)";
    window.playerCount = 1;
  } else {
    jogador = "O";
    meuTurno = false;
    status.innerText = "Você é O (aguarde)";
  }
};

// receber jogada
socket.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.tipo === "cheio") {
    status.innerText = "Sala cheia 😢";
    return;
  }

  const casa = casas[data.index];

  casa.innerText = data.jogador;
  tabuleiro[data.index] = data.jogador;

  casa.style.color = data.jogador === "X" ? "#00aaff" : "#ff3b3b";

  som.play();

  let resultado = verificarVitoria();

  if (resultado) {
    status.innerText = "Você perdeu 😭";
    destacarVitoria(resultado.combinacao);
    jogoAcabou = true;
    return;
  }

  if (verificarEmpate()) {
    status.innerText = "Empate!";
    jogoAcabou = true;
    return;
  }

  jogador = data.jogador === "X" ? "O" : "X";
  meuTurno = true;
  status.innerText = "Sua vez";
};

socket.onerror = () => {
  status.innerText = "Erro de conexão ❌";
};

socket.onclose = () => {
  status.innerText = "Desconectado 😢";
};

// clique
casas.forEach((casa, index) => {
  casa.addEventListener("click", () => {

    if (!meuTurno || jogoAcabou) return;
    if (casa.innerText !== "") return;

    casa.innerText = jogador;
    tabuleiro[index] = jogador;

    casa.style.color = jogador === "X" ? "#00aaff" : "#ff3b3b";

    som.play();

    socket.send(JSON.stringify({
      index: index,
      jogador: jogador
    }));

    let resultado = verificarVitoria();

    if (resultado) {
      status.innerText = "Você venceu 😎";
      destacarVitoria(resultado.combinacao);
      jogoAcabou = true;
      return;
    }

    if (verificarEmpate()) {
      status.innerText = "Empate!";
      jogoAcabou = true;
      return;
    }

    jogador = jogador === "X" ? "O" : "X";
    meuTurno = false;
    status.innerText = "Vez do adversário";
  });
});

// vitória
function verificarVitoria() {
  const combinacoes = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for (let combo of combinacoes) {
    const [a,b,c] = combo;

    if (tabuleiro[a] &&
        tabuleiro[a] === tabuleiro[b] &&
        tabuleiro[a] === tabuleiro[c]) {
      return { jogador: tabuleiro[a], combinacao: combo };
    }
  }

  return null;
}

// empate
function verificarEmpate() {
  return tabuleiro.every(c => c !== "");
}

// animação
function destacarVitoria(combinacao) {
  combinacao.forEach(i => {
    casas[i].classList.add("vencedor");
  });
}

// reset
botao.addEventListener("click", () => {
  tabuleiro = ["","","","","","","","",""];
  jogoAcabou = false;
  jogador = "X";
  meuTurno = true;

  casas.forEach(casa => {
    casa.innerText = "";
    casa.style.color = "";
    casa.classList.remove("vencedor");
  });

  status.innerText = "Novo jogo!";
});