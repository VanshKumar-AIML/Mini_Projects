// Grid and game state
const gridSize = 8;
let gridState = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
let score = 0;
let gameOver = false;
let recentShapes = [];
const maxRecent = 5; // Avoid repeating last 5 shapes

// DOM elements
const grid = document.getElementById('grid');
const blocksContainer = document.getElementById('blocks');
const scoreDisplay = document.getElementById('score');
const gameOverDisplay = document.getElementById('gameOver');
const clearSound = document.getElementById('clearSound');

// Create grid
function createGrid() {
  grid.innerHTML = '';
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = r;
      cell.dataset.col = c;
      grid.appendChild(cell);
    }
  }
}

// Shape pool
const shapePool = [
  // Squares
  [[1, 1], [1, 1]],
  [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  // Horizontal lines
  [[1, 1, 1, 1]],
  [[1, 1, 1, 1, 1]],
  [[1, 1, 1, 1, 1, 1]],
  // Vertical lines
  [[1], [1], [1], [1]],
  [[1], [1], [1], [1], [1]],
  [[1], [1], [1], [1], [1], [1]],
  // Triangles
  [[1, 0, 0], [1, 1, 0], [1, 1, 1]], // Left triangle
  [[0, 0, 1], [0, 1, 1], [1, 1, 1]]  // Right triangle
];

// Generate 3 random blocks
function generateBlocks() {
  blocksContainer.innerHTML = '';

  const availableShapes = shapePool.filter(shape => {
    const shapeStr = JSON.stringify(shape);
    return !recentShapes.includes(shapeStr);
  });

  const selectedShapes = [];

  for (let i = 0; i < 3; i++) {
    let shape;
    if (availableShapes.length > 0) {
      shape = availableShapes[Math.floor(Math.random() * availableShapes.length)];
    } else {
      shape = shapePool[Math.floor(Math.random() * shapePool.length)];
    }

    const shapeStr = JSON.stringify(shape);
    selectedShapes.push(shapeStr);
    recentShapes.push(shapeStr);

    // Trim history to avoid overflow
    if (recentShapes.length > maxRecent) {
      recentShapes.shift();
    }

    const block = document.createElement('div');
    block.classList.add('block');
    block.dataset.shape = shapeStr;

    shape.forEach(row => {
      row.forEach(val => {
        const cell = document.createElement('div');
        if (val) cell.classList.add('block-cell');
        block.appendChild(cell);
      });
    });

    block.draggable = true;
    block.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', block.dataset.shape);
      e.dataTransfer.setData('block-id', i);
    });

    blocksContainer.appendChild(block);
  }
}

// Check if shape fits at position
function canPlaceShape(shape, startRow, startCol) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const row = startRow + r;
        const col = startCol + c;
        if (
          row >= gridSize ||
          col >= gridSize ||
          gridState[row][col] === 1
        ) return false;
      }
    }
  }
  return true;
}

// Place shape
function placeShape(shape, startRow, startCol) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const row = startRow + r;
        const col = startCol + c;
        gridState[row][col] = 1;
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        cell.classList.add('filled');
      }
    }
  }
  checkAndClearLines();
}

// Try auto-placement
function autoPlaceShape(shape) {
  for (let r = 0; r <= gridSize - shape.length; r++) {
    for (let c = 0; c <= gridSize - shape[0].length; c++) {
      if (canPlaceShape(shape, r, c)) {
        placeShape(shape, r, c);
        return true;
      }
    }
  }
  return false;
}

// Test placement without modifying grid
function canPlaceAnywhere(shape) {
  for (let r = 0; r <= gridSize - shape.length; r++) {
    for (let c = 0; c <= gridSize - shape[0].length; c++) {
      if (canPlaceShape(shape, r, c)) return true;
    }
  }
  return false;
}

// Check if any block can be placed
function canPlaceAnyBlock() {
  const blocks = Array.from(blocksContainer.children);
  for (const block of blocks) {
    const shape = JSON.parse(block.dataset.shape);
    if (canPlaceAnywhere(shape)) return true;
  }
  return false;
}

// Clear full rows and columns
function checkAndClearLines() {
  let rowsToClear = [];
  let colsToClear = [];

  for (let r = 0; r < gridSize; r++) {
    if (gridState[r].every(cell => cell === 1)) rowsToClear.push(r);
  }

  for (let c = 0; c < gridSize; c++) {
    if (gridState.every(row => row[c] === 1)) colsToClear.push(c);
  }

  if (rowsToClear.length || colsToClear.length) clearSound.play();

  rowsToClear.forEach(r => {
    for (let c = 0; c < gridSize; c++) {
      const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
      cell.classList.add('clear-animate');
      setTimeout(() => {
        cell.classList.remove('filled', 'clear-animate');
        gridState[r][c] = 0;
      }, 500);
    }
    score += 10;
  });

  colsToClear.forEach(c => {
    for (let r = 0; r < gridSize; r++) {
      const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
      cell.classList.add('clear-animate');
      setTimeout(() => {
        cell.classList.remove('filled', 'clear-animate');
        gridState[r][c] = 0;
      }, 500);
    }
    score += 10;
  });

  scoreDisplay.textContent = score;
}

// Handle drop
grid.addEventListener('dragover', e => e.preventDefault());

grid.addEventListener('drop', e => {
  if (gameOver) return;

  const shape = JSON.parse(e.dataTransfer.getData('text/plain'));
  const blockId = e.dataTransfer.getData('block-id');
  const target = e.target;
  if (!target.classList.contains('cell')) return;

  const startRow = parseInt(target.dataset.row);
  const startCol = parseInt(target.dataset.col);

  // Try placing shape
  let placed = false;
  if (canPlaceShape(shape, startRow, startCol)) {
    placeShape(shape, startRow, startCol);
    placed = true;
  } else {
    placed = autoPlaceShape(shape);
  }

  if (placed) {
    // Remove block
    blocksContainer.children[blockId]?.remove();

    // If all blocks are placed, generate new ones
    if (blocksContainer.children.length === 0) {
      generateBlocks();

      // After generating, check if any new block can be placed
      if (!canPlaceAnyBlock()) {
        endGame();
      }
    }
  }
});

// End game
function endGame() {
  gameOver = true;
  gameOverDisplay.style.display = 'block';
  blocksContainer.innerHTML = '';
}

// Initialize game
function initGame() {
  createGrid();
  generateBlocks();
  score = 0;
  scoreDisplay.textContent = score;
  gameOver = false;
  gameOverDisplay.style.display = 'none';
}

initGame();
function canPlaceAnyBlock() {
  const blocks = Array.from(blocksContainer.children);
  for (const block of blocks) {
    const shape = JSON.parse(block.dataset.shape);
    if (canPlaceAnywhere(shape)) return true;
  }
  return false;
}

function canPlaceAnywhere(shape) {
  for (let r = 0; r <= gridSize - shape.length; r++) {
    for (let c = 0; c <= gridSize - shape[0].length; c++) {
      if (canPlaceShape(shape, r, c)) return true;
    }
  }
  return false;
}
function reset() {
  createGrid();
}
createGrid();
