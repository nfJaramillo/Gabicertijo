const puzzles = [
  {
    id: 1,
    prompt: `Observa la secuencia:
3, 7, 16, 32, 57, ...

Cada paso suma el siguiente cuadrado perfecto en orden creciente.
¿Cuál es el siguiente número?`,
    answer: "93",
    fragment: "Eres",
  },
  {
    id: 2,
    prompt: `Toma la palabra NEXO.
A cada letra aplícale un desplazamiento de +1 en el alfabeto español sin considerar la ñ.
Luego invierte el resultado.

¿Qué palabra obtienes?`,
    answer: "pyfo",
    fragment: "mi",
  },
  {
    id: 3,
    prompt: `Escribe todos los números del 1 al 10 en binario.
Ahora cuenta cuántos bits 1 aparecen en total.

¿Cuál es el total?`,
    answer: "17",
    fragment: "matrix",
  },
  {
    id: 4,
    prompt: `Piensa en un número de dos cifras.
La cifra de las decenas es 3 más que la cifra de las unidades.
La suma de ambas cifras es 11.

¿Cuál es ese número?`,
    answer: "74",
    fragment: "favorita",
  },
  {
    id: 5,
    prompt: `Hay una regla final:
si tomas la suma de los números pares del 2 al 10 y le restas la suma de los impares del 1 al 9, obtienes un valor.
Ese valor, escrito tal cual, es la respuesta.

¿Cuál es?`,
    answer: "5",
    fragment: "muaaa",
  },
];

// Para añadir o modificar acertijos, edita el array puzzles: cada objeto controla el id, el enunciado, la respuesta correcta y el fragmento que se suma al mensaje final.
// Si quieres cambiar la frase final, sustituye los valores de fragment dentro de puzzles; el mensaje se construye en el mismo orden del array.

const secretMessageFragments = [];

const canvas = document.getElementById("matrix-canvas");
const context = canvas.getContext("2d");
const log = document.getElementById("log");
const inputForm = document.getElementById("input-form");
const answerInput = document.getElementById("answer-input");

const matrixCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-/\\<>[]{}()";
const fontSize = 18;
const rainSpeed = 0.28;
let columns = 0;
let drops = [];
let animationFrameId = 0;
let currentPuzzleIndex = 0;
let inputLocked = false;
let isFinished = false;
let introStarted = false;

function resizeCanvas() {
  const { innerWidth, innerHeight } = window;
  canvas.width = Math.floor(innerWidth * window.devicePixelRatio);
  canvas.height = Math.floor(innerHeight * window.devicePixelRatio);
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

  columns = Math.ceil(innerWidth / fontSize);
  drops = Array.from({ length: columns }, () => Math.random() * innerHeight / fontSize);
}

function drawMatrixRain() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  context.fillStyle = "rgba(0, 0, 0, 0.08)";
  context.fillRect(0, 0, width, height);
  context.fillStyle = "rgba(102, 255, 136, 0.84)";
  context.font = `${fontSize}px "Courier New", Courier, monospace`;

  for (let index = 0; index < columns; index += 1) {
    const character = matrixCharacters.charAt(Math.floor(Math.random() * matrixCharacters.length));
    const x = index * fontSize;
    const y = drops[index] * fontSize;

    context.fillText(character, x, y);

    if (y > height && Math.random() > 0.975) {
      drops[index] = 0;
    }

    drops[index] += rainSpeed;
  }

  animationFrameId = window.requestAnimationFrame(drawMatrixRain);
}

function scrollLogToBottom() {
  log.scrollTop = log.scrollHeight;
}

function createLine(text, className = "") {
  const line = document.createElement("p");
  line.className = `terminal__line${className ? ` ${className}` : ""}`;
  line.textContent = text;
  log.appendChild(line);
  scrollLogToBottom();
  return line;
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

async function typeText(text, className = "") {
  const line = document.createElement("p");
  line.className = `terminal__line${className ? ` ${className}` : ""}`;
  log.appendChild(line);

  let buffer = "";
  for (const character of text) {
    buffer += character;
    line.textContent = buffer;
    scrollLogToBottom();
    await wait(character === "\n" ? 60 : 18);
  }

  scrollLogToBottom();
  return line;
}

async function typeBlock(lines, className = "") {
  for (let index = 0; index < lines.length; index += 1) {
    await typeText(lines[index], className);
    if (index < lines.length - 1) {
      await wait(150);
    }
  }
}

function normalizeValue(value) {
  return String(value).trim().toLowerCase().replace(/\s+/g, " ");
}

function getCurrentPuzzle() {
  return puzzles[currentPuzzleIndex];
}

async function showPuzzlePrompt(puzzle) {
  await typeText(`ACERTIJO [${puzzle.id}] // fragmento bloqueado`, "terminal__line--muted");
  await wait(160);
  const promptLines = puzzle.prompt.split("\n");
  await typeBlock(promptLines);
  createLine("", "terminal__line--muted");
  answerInput.disabled = false;
  inputLocked = false;
  answerInput.focus();
}

async function completeProtocol() {
  isFinished = true;
  answerInput.disabled = true;
  inputLocked = true;

  const finalMessage = secretMessageFragments.join(" ");
  await wait(240);
  await typeText(`MENSAJE FINAL: ${finalMessage}`, "terminal__line--success");
  await typeText("PROTOCOLO COMPLETADO", "terminal__line--success");
  await typeText("ACCESO EXCLUSIVO PARA LINDA", "terminal__line--success");
  await typeText("feliz mes, mas un año mas 8 meses", "terminal__line--success");
  await typeText("FIN DE LA TRANSMISIÓN", "terminal__line--muted");
}

async function advancePuzzle() {
  currentPuzzleIndex += 1;

  if (currentPuzzleIndex >= puzzles.length) {
    await completeProtocol();
    return;
  }

  const nextPuzzle = getCurrentPuzzle();
  await wait(300);
  await showPuzzlePrompt(nextPuzzle);
}

async function handleSubmission(event) {
  event.preventDefault();

  if (inputLocked || isFinished) {
    return;
  }

  const userAnswer = answerInput.value.trim();
  if (!userAnswer) {
    return;
  }

  inputLocked = true;
  answerInput.disabled = true;
  createLine(`> ${userAnswer}`);
  answerInput.value = "";

  const puzzle = getCurrentPuzzle();
  const normalizedUserAnswer = normalizeValue(userAnswer);
  const normalizedExpectedAnswer = normalizeValue(puzzle.answer);

  await wait(250);

  if (normalizedUserAnswer === normalizedExpectedAnswer) {
    secretMessageFragments.push(puzzle.fragment);
    await typeText(`ACERTIJO [${puzzle.id}] RESUELTO // fragmento: "${puzzle.fragment}"`, "terminal__line--success");
    await advancePuzzle();
    return;
  }

  await typeText("Respuesta incorrecta, intenta de nuevo.", "terminal__line--error");
  await wait(120);
  answerInput.disabled = false;
  inputLocked = false;
  answerInput.focus();
}

async function bootTerminal() {
  if (introStarted) {
    return;
  }

  introStarted = true;

  await typeBlock([
    "INICIALIZANDO CANAL DE ENIGMAS...",
    "SINCRONIZANDO LLUVIA DE DATOS...",
    "EL SISTEMA SOLO RESPONDE A QUIEN RESUELVE."
  ], "terminal__line--muted");

  await wait(220);
  await showPuzzlePrompt(getCurrentPuzzle());
}

window.addEventListener("resize", resizeCanvas);
inputForm.addEventListener("submit", handleSubmission);
answerInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    inputForm.requestSubmit();
  }
});

resizeCanvas();
drawMatrixRain();
bootTerminal();
