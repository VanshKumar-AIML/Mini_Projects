const board = document.getElementById("board");
const pieces = {
  r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
  R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
};

// 🧩 Game state
let gameState = [];
let currentPlayer = "white";
let lastMove = null;
let draggedPiece = null;
let fromSquare = null;

// 📦 Initialize board
function initGame() {
  gameState = [
    ["r","n","b","q","k","b","n","r"],
    ["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],
    ["R","N","B","Q","K","B","N","R"]
  ];
  currentPlayer = "white";
  lastMove = null;
  renderBoard();
}

// 🎨 Render board
function renderBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement("div");
      square.className = "square " + ((row + col) % 2 === 0 ? "light" : "dark");
      square.dataset.row = row;
      square.dataset.col = col;

      const piece = gameState[row][col];
      if (piece) {
        square.textContent = pieces[piece];
        square.draggable = true;
        square.addEventListener("dragstart", handleDragStart);
      }

      square.addEventListener("dragover", handleDragOver);
      square.addEventListener("drop", handleDrop);
      board.appendChild(square);
    }
  }
}

// 🖱️ Drag handlers
function handleDragStart(e) {
  draggedPiece = e.target.textContent;
  fromSquare = e.target;
}

function handleDragOver(e) {
  e.preventDefault();
}

function handleDrop(e) {
  const toRow = parseInt(e.target.dataset.row);
  const toCol = parseInt(e.target.dataset.col);
  const fromRow = parseInt(fromSquare.dataset.row);
  const fromCol = parseInt(fromSquare.dataset.col);

  const movingPiece = gameState[fromRow][fromCol];
  const targetPiece = gameState[toRow][toCol];

  if (isLegalMove(movingPiece, fromRow, fromCol, toRow, toCol)) {
    lastMove = {
      fromRow, fromCol, toRow, toCol,
      captured: targetPiece,
      piece: movingPiece
    };
    gameState[toRow][toCol] = movingPiece;
    gameState[fromRow][fromCol] = "";
    togglePlayer();
    renderBoard();
  }
}

// ✅ Move validation (basic pawn logic)
function isLegalMove(piece, fromRow, fromCol, toRow, toCol) {
  if (!piece) return false;
  const isWhite = piece === piece.toUpperCase();
  if ((currentPlayer === "white" && !isWhite) || (currentPlayer === "black" && isWhite)) return false;

  if (piece.toLowerCase() === "p") {
    const direction = isWhite ? -1 : 1;
    if (fromCol === toCol && gameState[toRow][toCol] === "") {
      if (toRow === fromRow + direction) return true;
    }
    if (Math.abs(fromCol - toCol) === 1 && toRow === fromRow + direction && gameState[toRow][toCol] !== "") {
      return true;
    }
  }

  // Add more rules for other pieces here...
  return true;
}

// 🔄 Manual move input
function manualMove() {
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;

  const fromCol = from.charCodeAt(0) - 97;
  const fromRow = 8 - parseInt(from[1]);
  const toCol = to.charCodeAt(0) - 97;
  const toRow = 8 - parseInt(to[1]);

  const piece = gameState[fromRow][fromCol];
  const target = gameState[toRow][toCol];

  if (isLegalMove(piece, fromRow, fromCol, toRow, toCol)) {
    lastMove = {
      fromRow, fromCol, toRow, toCol,
      captured: target,
      piece
    };
    gameState[toRow][toCol] = piece;
    gameState[fromRow][fromCol] = "";
    togglePlayer();
    renderBoard();
  }
}

// 🔁 Undo last move
function undoLastMove() {
  if (!lastMove) return;
  const { fromRow, fromCol, toRow, toCol, captured, piece } = lastMove;
  gameState[fromRow][fromCol] = piece;
  gameState[toRow][toCol] = captured;
  togglePlayer();
  lastMove = null;
  renderBoard();
}

// 🔄 Toggle turn
function togglePlayer() {
  currentPlayer = currentPlayer === "white" ? "black" : "white";
}

// 🚀 Start game
initGame();