class Sensor {
  constructor(nome, tipo, valor) {
    this.nome = nome;
    this.tipo = tipo;
    this.valor = Number(valor);
  }

  verificarStatus() {
    if (this.tipo === "TEMPERATURA" && this.valor > 50) return "CRÍTICO";
    if (this.tipo === "PRESSAO" && this.valor > 100) return "CRÍTICO";
    if (this.tipo === "UMIDADE" && (this.valor < 30 || this.valor > 80)) return "CRÍTICO";
    return "NORMAL";
  }

  pegarUnidade() {
    if (this.tipo === "TEMPERATURA") return "°C";
    if (this.tipo === "PRESSAO") return "Bar";
    if (this.tipo === "UMIDADE") return "%";
  }
}

let sensores = JSON.parse(localStorage.getItem("sensores")) || [];
let grafico = null;

const nomeInput = document.getElementById("nome");
const tipoInput = document.getElementById("tipo");
const valorInput = document.getElementById("valor");
const btnAdicionar = document.getElementById("btnAdicionar");
const btnLimpar = document.getElementById("btnLimpar");
const cards = document.getElementById("cards");

btnAdicionar.addEventListener("click", adicionarSensor);
btnLimpar.addEventListener("click", limparTudo);

nomeInput.addEventListener("blur", function () {
  nomeInput.value = nomeInput.value.trim().toUpperCase();
});

valorInput.addEventListener("keyup", function () {
  console.log("Valor digitado:", valorInput.value);
});

function salvarLocalStorage() {
  localStorage.setItem("sensores", JSON.stringify(sensores));
}

function adicionarSensor() {
  const nome = nomeInput.value.trim().toUpperCase();
  const tipo = tipoInput.value;
  const valor = valorInput.value;

  if (nome === "" || valor === "") {
    alert("Preencha todos os campos!");
    return;
  }

  const sensor = new Sensor(nome, tipo, valor);

  sensores.push(sensor);
  salvarLocalStorage();

  nomeInput.value = "";
  valorInput.value = "";

  renderizarCards();
  atualizarGrafico();
}

function renderizarCards() {
  cards.innerHTML = "";

  sensores.forEach(function (item) {
    const sensor = new Sensor(item.nome, item.tipo, item.valor);
    const status = sensor.verificarStatus();

    const card = document.createElement("div");
    card.className = "card";

    if (status === "CRÍTICO") {
      card.classList.add("critico-card");
    }

    card.innerHTML = `
      <h3>${sensor.nome}</h3>
      <p>Tipo: ${sensor.tipo}</p>
      <p class="valor">${sensor.valor} ${sensor.pegarUnidade()}</p>
      <strong class="${status === "CRÍTICO" ? "critico" : "normal"}">${status}</strong>
    `;

    cards.appendChild(card);
  });
}

function calcularMedia(tipo) {
  const filtrados = sensores.filter(function (sensor) {
    return sensor.tipo === tipo;
  });

  if (filtrados.length === 0) return 0;

  const soma = filtrados.reduce(function (total, sensor) {
    return total + Number(sensor.valor);
  }, 0);

  return soma / filtrados.length;
}

function atualizarGrafico() {
  const canvas = document.getElementById("grafico");

  if (grafico !== null) {
    grafico.destroy();
  }

  grafico = new Chart(canvas, {
    type: "bar",
    data: {
      labels: ["Temperatura", "Pressão", "Umidade"],
      datasets: [{
        label: "Média dos Sensores",
        data: [
          calcularMedia("TEMPERATURA"),
          calcularMedia("PRESSAO"),
          calcularMedia("UMIDADE")
        ]
      }]
    }
  });
}

function limparTudo() {
  sensores = [];
  localStorage.removeItem("sensores");
  renderizarCards();
  atualizarGrafico();
}

renderizarCards();
atualizarGrafico();