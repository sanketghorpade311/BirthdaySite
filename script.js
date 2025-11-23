// Game State
let gameState = {
  currentPage: "home",
  completedGames: {
    incoherent: false,
    crossword: false,
    emoji: false,
    wordSearch: false,
  },
  collectedNumbers: [],
  incoherentGame: {
    currentPuzzle: 0,
  },
  crosswordGame: {
    selectedCell: null,
    currentDirection: "across",
    completedWords: new Set(),
    grid: [],
  },
  emojiGame: {
    cards: [],
    flippedCards: [],
    matchesFound: 0,
    moves: 0,
    waiting: false,
  },
  wordSearchGame: {
    foundWords: new Set(),
    selectedCells: [],
    currentWord: "",
  },
};

// Game Data
const incoherentPuzzles = [
  {
    id: 1,
    phrase: "Kaarl sbrg elephun",
    answer: "Carlsberg Elephant",
    hint: "elephant",
  },
  {
    id: 2,
    phrase: "Buh-tuh gaa lic Chih-kuhn",
    answer: "Butter Garlic chicken",
    hint: "chicken",
  },
];

const crosswordData = {
  gridSize: { rows: 8, cols: 7 },
  words: [
    {
      number: 1,
      direction: "down",
      answer: "ARGAN",
      start_row: 1,
      start_col: 0,
      clue: "Sanket's New Shampoo got that name",
    },
    {
      number: 2,
      direction: "down",
      answer: "FINANCE",
      start_row: 1,
      start_col: 2,
      clue: "Money money money money",
    },
    {
      number: 3,
      direction: "down",
      answer: "SHELLS",
      start_row: 2,
      start_col: 4,
      clue: "I got them from goa for you",
    },
    {
      number: 4,
      direction: "down",
      answer: "ANIME",
      start_row: 2,
      start_col: 6,
      clue: "We have been watching this together quite a bit",
    },
    {
      number: 5,
      direction: "across",
      answer: "GENSHIN",
      start_row: 3,
      start_col: 0,
      clue: "Your favorite PC game",
    },
    {
      number: 6,
      direction: "across",
      answer: "NILAM",
      start_row: 5,
      start_col: 2,
      clue: "My boss",
    },
    {
      number: 7,
      direction: "across",
      answer: "BEERS",
      start_row: 7,
      start_col: 0,
      clue: "Aliva drinks this a lot for how much she says she hates it",
    },
  ],
};

const emojiCardFaces = ["🌟", "🍎", "🚀", "💡", "🧩", "🎸", "🎨", "🏆"];

const wordSearchWords = ["BLUE", "COFFEE", "DATE", "LUFFY", "TOKAI"];
const wordSearchGridData = [
  ["L", "T", "E", "C", "J", "G"],
  ["U", "Z", "O", "T", "Y", "G"],
  ["F", "V", "K", "K", "A", "J"],
  ["F", "S", "J", "M", "A", "D"],
  ["Y", "B", "L", "U", "E", "I"],
  ["E", "E", "F", "F", "O", "C"],
];

/* ========================================
   UTILITY FUNCTIONS
   ======================================== */

function showPage(pageId) {
  const pages = [
    "homePage",
    "gameSelectionPage",
    "incoherentPage",
    "crosswordPage",
    "emojiPage",
    "wordSearchPage",
    "completionPage",
    "finalCodePage",
  ];
  pages.forEach((id) => {
    const page = document.getElementById(id);
    if (id === pageId) {
      page.classList.remove("hidden");
      page.classList.add("visible", "fade-in");
    } else {
      page.classList.add("hidden");
      page.classList.remove("visible", "fade-in");
    }
  });
}

function createConfetti() {
  const colors = ["#FFB6C1", "#E6E6FA", "#98FF98", "#FFDAB9", "#FF6B87"];
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 3 + "s";
    confetti.style.animationDuration = Math.random() * 3 + 2 + "s";
    document.body.appendChild(confetti);
    setTimeout(() => {
      confetti.remove();
    }, 5000);
  }
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function updateGameSelection() {
  document.getElementById("incoherentStatus").textContent = gameState
    .completedGames.incoherent
    ? "✓"
    : "";
  document.getElementById("crosswordStatus").textContent = gameState
    .completedGames.crossword
    ? "✓"
    : "";
  document.getElementById("emojiStatus").textContent = gameState.completedGames
    .emoji
    ? "✓"
    : "";
  document.getElementById("wordSearchStatus").textContent = gameState
    .completedGames.wordSearch
    ? "✓"
    : "";

  const count = gameState.collectedNumbers.length;
  document.getElementById("numbersCount").textContent = `${count}/4`;

  document.getElementById("selectIncoherentBtn").disabled =
    gameState.completedGames.incoherent;
  document.getElementById("selectCrosswordBtn").disabled =
    gameState.completedGames.crossword;
  document.getElementById("selectEmojiBtn").disabled =
    gameState.completedGames.emoji;
  document.getElementById("selectWordSearchBtn").disabled =
    gameState.completedGames.wordSearch;

  // Check if all games are completed
  if (
    gameState.completedGames.incoherent &&
    gameState.completedGames.crossword &&
    gameState.completedGames.emoji &&
    gameState.completedGames.wordSearch
  ) {
    showFinalCode();
  }
}

function showFinalCode() {
  // Build code in specific order: B (Incoherent), 1 (Crossword), 0 (Emoji), 4 (Word Search)
  const code = "B" + "1" + "0" + "4"; // Always B104
  document.getElementById("finalCode").textContent = code;
  showPage("finalCodePage");
  createConfetti();
}

/* ========================================
   INCOHERENT GAME FUNCTIONS
   ======================================== */

function initIncoherentGame() {
  gameState.incoherentGame.currentPuzzle = 0;
  loadCurrentPuzzle();
}

function loadCurrentPuzzle() {
  const puzzle = incoherentPuzzles[gameState.incoherentGame.currentPuzzle];
  document.getElementById(
    "gameProgress"
  ).textContent = `Puzzle ${puzzle.id} of 2`;
  document.getElementById("puzzlePhrase").textContent = puzzle.phrase;
  document.getElementById("answerInput").value = "";
  document.getElementById("answerInput").focus();
  document.getElementById("hintContainer").classList.add("hidden");
  document.getElementById("feedback").classList.add("hidden");
  document.getElementById("nextBtn").classList.add("hidden");
  document.getElementById("submitBtn").disabled = false;
}

function submitAnswer() {
  const userAnswer = document.getElementById("answerInput").value.trim();
  const correctAnswer =
    incoherentPuzzles[gameState.incoherentGame.currentPuzzle].answer;
  const feedback = document.getElementById("feedback");

  if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
    feedback.textContent = "Correct!";
    feedback.className = "feedback feedback--correct";
    feedback.classList.remove("hidden");
    document.getElementById("nextBtn").classList.remove("hidden");
    document.getElementById("submitBtn").disabled = true;
    createConfetti();
  } else {
    feedback.textContent = "Try again";
    feedback.className = "feedback feedback--incorrect";
    feedback.classList.remove("hidden");
    setTimeout(() => {
      feedback.classList.add("hidden");
    }, 2000);
  }
}

function toggleHint() {
  const hintContainer = document.getElementById("hintContainer");
  const puzzle = incoherentPuzzles[gameState.incoherentGame.currentPuzzle];
  if (hintContainer.classList.contains("hidden")) {
    hintContainer.textContent = `Hint: ${puzzle.hint}`;
    hintContainer.classList.remove("hidden");
  } else {
    hintContainer.classList.add("hidden");
  }
}

function nextPuzzle() {
  gameState.incoherentGame.currentPuzzle++;
  if (gameState.incoherentGame.currentPuzzle < incoherentPuzzles.length) {
    loadCurrentPuzzle();
  } else {
    completeIncoherentGame();
  }
}

function completeIncoherentGame() {
  gameState.completedGames.incoherent = true;
  gameState.collectedNumbers.push("B");
  showCompletionPage("Incoherent", "B");
}

/* ========================================
   CROSSWORD GAME FUNCTIONS
   ======================================== */

function initCrosswordGame() {
  createCrosswordGrid();
  renderClues();
}

function createCrosswordGrid() {
  const grid = document.getElementById("crosswordGrid");
  grid.innerHTML = "";
  gameState.crosswordGame.grid = Array(crosswordData.gridSize.rows)
    .fill(null)
    .map(() => Array(crosswordData.gridSize.cols).fill(null));

  crosswordData.words.forEach((word) => {
    for (let i = 0; i < word.answer.length; i++) {
      const row =
        word.direction === "across" ? word.start_row : word.start_row + i;
      const col =
        word.direction === "across" ? word.start_col + i : word.start_col;

      if (!gameState.crosswordGame.grid[row][col]) {
        gameState.crosswordGame.grid[row][col] = {
          letter: "",
          correctLetter: word.answer[i],
          number: i === 0 ? word.number : null,
        };
      } else {
        if (i === 0) {
          gameState.crosswordGame.grid[row][col].number = word.number;
        }
      }
    }
  });

  for (let r = 0; r < crosswordData.gridSize.rows; r++) {
    for (let c = 0; c < crosswordData.gridSize.cols; c++) {
      const cell = document.createElement("div");

      if (!gameState.crosswordGame.grid[r][c]) {
        cell.className = "crossword-cell black";
      } else {
        cell.className = "crossword-cell";
        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 1;
        input.dataset.row = r;
        input.dataset.col = c;
        input.addEventListener("input", handleCellInput);
        input.addEventListener("keydown", handleCellKeydown);
        cell.appendChild(input);

        if (gameState.crosswordGame.grid[r][c].number) {
          const numberSpan = document.createElement("span");
          numberSpan.className = "cell-number";
          numberSpan.textContent = gameState.crosswordGame.grid[r][c].number;
          cell.appendChild(numberSpan);
        }
      }

      grid.appendChild(cell);
    }
  }
}

function handleCellInput(e) {
  const input = e.target;
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);
  gameState.crosswordGame.grid[row][col].letter = input.value.toUpperCase();

  if (input.value) {
    moveToNextCell(row, col);
  }
}

function handleCellKeydown(e) {
  const input = e.target;
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);

  if (e.key === "Backspace" && !input.value) {
    moveToPreviousCell(row, col);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    moveToNextCell(row, col);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    moveToPreviousCell(row, col);
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    moveCellVertical(row, col, 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    moveCellVertical(row, col, -1);
  }
}

function moveToNextCell(row, col) {
  const nextCol = col + 1;
  if (
    nextCol < crosswordData.gridSize.cols &&
    gameState.crosswordGame.grid[row][nextCol]
  ) {
    const nextInput = document.querySelector(
      `input[data-row="${row}"][data-col="${nextCol}"]`
    );
    if (nextInput) nextInput.focus();
  }
}

function moveToPreviousCell(row, col) {
  const prevCol = col - 1;
  if (prevCol >= 0 && gameState.crosswordGame.grid[row][prevCol]) {
    const prevInput = document.querySelector(
      `input[data-row="${row}"][data-col="${prevCol}"]`
    );
    if (prevInput) prevInput.focus();
  }
}

function moveCellVertical(row, col, direction) {
  const newRow = row + direction;
  if (
    newRow >= 0 &&
    newRow < crosswordData.gridSize.rows &&
    gameState.crosswordGame.grid[newRow][col]
  ) {
    const nextInput = document.querySelector(
      `input[data-row="${newRow}"][data-col="${col}"]`
    );
    if (nextInput) nextInput.focus();
  }
}

function renderClues() {
  const acrossClues = document.getElementById("acrossClues");
  const downClues = document.getElementById("downClues");
  acrossClues.innerHTML = "";
  downClues.innerHTML = "";

  crosswordData.words.forEach((word) => {
    const clueDiv = document.createElement("div");
    clueDiv.className = "clue";
    clueDiv.innerHTML = `
      <span class="clue-number">${word.number}.</span>
      <span class="clue-text">${word.clue}</span>
    `;

    if (word.direction === "across") {
      acrossClues.appendChild(clueDiv);
    } else {
      downClues.appendChild(clueDiv);
    }
  });
}

function checkCrossword() {
  let allCorrect = true;

  for (let r = 0; r < crosswordData.gridSize.rows; r++) {
    for (let c = 0; c < crosswordData.gridSize.cols; c++) {
      const cellData = gameState.crosswordGame.grid[r][c];
      if (cellData) {
        const input = document.querySelector(
          `input[data-row="${r}"][data-col="${c}"]`
        );
        if (cellData.letter !== cellData.correctLetter) {
          allCorrect = false;
          input.parentElement.classList.remove("correct");
        } else {
          input.parentElement.classList.add("correct");
        }
      }
    }
  }

  const feedback = document.getElementById("crosswordFeedback");
  if (allCorrect) {
    feedback.textContent = "Perfect! All answers are correct! 🎉";
    feedback.className = "feedback feedback--correct";
    feedback.classList.remove("hidden");
    createConfetti();
    setTimeout(() => completeCrosswordGame(), 2000);
  } else {
    feedback.textContent = "Some answers are incorrect. Keep trying!";
    feedback.className = "feedback feedback--incorrect";
    feedback.classList.remove("hidden");
    setTimeout(() => feedback.classList.add("hidden"), 3000);
  }
}

function clearCrossword() {
  const inputs = document.querySelectorAll(".crossword-cell input");
  inputs.forEach((input) => {
    input.value = "";
    input.parentElement.classList.remove("correct");
  });
  gameState.crosswordGame.grid.forEach((row) => {
    row.forEach((cell) => {
      if (cell) cell.letter = "";
    });
  });
}

function completeCrosswordGame() {
  gameState.completedGames.crossword = true;
  gameState.collectedNumbers.push(1);
  showCompletionPage("Crossword", 1);
}

/* ========================================
   EMOJI FLIP GAME FUNCTIONS
   ======================================== */

function initEmojiGame() {
  gameState.emojiGame.moves = 0;
  gameState.emojiGame.matchesFound = 0;
  gameState.emojiGame.flippedCards = [];
  gameState.emojiGame.waiting = false;

  updateEmojiStats();
  createEmojiBoard();
}

function createEmojiBoard() {
  const board = document.getElementById("emojiBoard");
  board.innerHTML = "";
  board.style.display = "grid";
  board.style.gridTemplateColumns = "repeat(4, 1fr)";
  board.style.gap = "10px";
  board.style.maxWidth = "400px";
  board.style.margin = "20px auto";

  const cardPairs = [...emojiCardFaces, ...emojiCardFaces];
  const shuffledCards = shuffleArray(cardPairs);

  shuffledCards.forEach((emoji, index) => {
    const cardContainer = document.createElement("div");
    cardContainer.style.aspectRatio = "1";
    cardContainer.style.perspective = "1000px";
    cardContainer.style.cursor = "pointer";
    cardContainer.dataset.index = index;
    cardContainer.dataset.emoji = emoji;

    const cardInner = document.createElement("div");
    cardInner.style.width = "100%";
    cardInner.style.height = "100%";
    cardInner.style.position = "relative";
    cardInner.style.transition = "transform 0.6s";
    cardInner.style.transformStyle = "preserve-3d";

    const cardFront = document.createElement("div");
    cardFront.style.position = "absolute";
    cardFront.style.width = "100%";
    cardFront.style.height = "100%";
    cardFront.style.backfaceVisibility = "hidden";
    cardFront.style.display = "flex";
    cardFront.style.alignItems = "center";
    cardFront.style.justifyContent = "center";
    cardFront.style.fontSize = "2.5rem";
    cardFront.style.background = "white";
    cardFront.style.border = "3px solid var(--color-primary)";
    cardFront.style.borderRadius = "12px";
    cardFront.style.transform = "rotateY(180deg)";
    cardFront.textContent = emoji;

    const cardBack = document.createElement("div");
    cardBack.style.position = "absolute";
    cardBack.style.width = "100%";
    cardBack.style.height = "100%";
    cardBack.style.backfaceVisibility = "hidden";
    cardBack.style.display = "flex";
    cardBack.style.alignItems = "center";
    cardBack.style.justifyContent = "center";
    cardBack.style.fontSize = "2rem";
    cardBack.style.fontWeight = "bold";
    cardBack.style.background = "var(--color-primary)";
    cardBack.style.color = "white";
    cardBack.style.borderRadius = "12px";
    cardBack.textContent = "?";

    cardInner.appendChild(cardBack);
    cardInner.appendChild(cardFront);
    cardContainer.appendChild(cardInner);

    cardContainer.addEventListener("click", () =>
      handleEmojiCardClick(cardContainer, cardInner)
    );

    board.appendChild(cardContainer);
  });
}

function handleEmojiCardClick(container, inner) {
  if (gameState.emojiGame.waiting) return;
  if (container.classList.contains("flipped")) return;
  if (container.classList.contains("matched")) return;

  container.classList.add("flipped");
  inner.style.transform = "rotateY(180deg)";
  gameState.emojiGame.flippedCards.push({ container, inner });

  if (gameState.emojiGame.flippedCards.length === 2) {
    gameState.emojiGame.moves++;
    updateEmojiStats();
    checkEmojiMatch();
  }
}

function checkEmojiMatch() {
  gameState.emojiGame.waiting = true;
  const [card1, card2] = gameState.emojiGame.flippedCards;
  const emoji1 = card1.container.dataset.emoji;
  const emoji2 = card2.container.dataset.emoji;

  if (emoji1 === emoji2) {
    setTimeout(() => {
      card1.container.classList.add("matched");
      card2.container.classList.add("matched");
      card1.container.style.opacity = "0.5";
      card2.container.style.opacity = "0.5";
      gameState.emojiGame.matchesFound++;
      updateEmojiStats();
      gameState.emojiGame.flippedCards = [];
      gameState.emojiGame.waiting = false;

      if (gameState.emojiGame.matchesFound === emojiCardFaces.length) {
        setTimeout(() => completeEmojiGame(), 500);
      }
    }, 500);
  } else {
    setTimeout(() => {
      card1.container.classList.remove("flipped");
      card2.container.classList.remove("flipped");
      card1.inner.style.transform = "rotateY(0deg)";
      card2.inner.style.transform = "rotateY(0deg)";
      gameState.emojiGame.flippedCards = [];
      gameState.emojiGame.waiting = false;
    }, 1000);
  }
}

function updateEmojiStats() {
  document.getElementById(
    "emojiMoves"
  ).textContent = `Moves: ${gameState.emojiGame.moves}`;
  document.getElementById(
    "emojiMatches"
  ).textContent = `Matches: ${gameState.emojiGame.matchesFound}/${emojiCardFaces.length}`;
}

function completeEmojiGame() {
  gameState.completedGames.emoji = true;
  gameState.collectedNumbers.push(0);
  showCompletionPage("Emoji Flip", 0);
}

/* ========================================
   WORD SEARCH GAME FUNCTIONS - TAP MODE
   ======================================== */

function initWordSearch() {
  gameState.wordSearchGame.foundWords.clear();
  gameState.wordSearchGame.selectedCells = [];
  gameState.wordSearchGame.currentWord = "";

  createWordSearchGrid();
  createWordsList();
  updateWordsFoundCount();
}

function createWordSearchGrid() {
  const grid = document.getElementById("wordSearchGrid");
  grid.innerHTML = "";
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "repeat(6, 1fr)";
  grid.style.gap = "5px";
  grid.style.maxWidth = "400px";
  grid.style.margin = "20px auto";
  grid.style.userSelect = "none";

  wordSearchGridData.forEach((row, rowIndex) => {
    row.forEach((letter, colIndex) => {
      const cell = document.createElement("div");
      cell.className = "word-search-cell";
      cell.textContent = letter;
      cell.dataset.row = rowIndex;
      cell.dataset.col = colIndex;
      cell.dataset.letter = letter;
      cell.style.aspectRatio = "1";
      cell.style.display = "flex";
      cell.style.alignItems = "center";
      cell.style.justifyContent = "center";
      cell.style.fontSize = "20px";
      cell.style.fontWeight = "700";
      cell.style.background = "var(--color-bg-1)";
      cell.style.borderRadius = "8px";
      cell.style.cursor = "pointer";
      cell.style.transition = "all 0.2s ease";

      // Tap to select letters one by one
      cell.addEventListener("click", () => handleCellTap(cell));

      grid.appendChild(cell);
    });
  });
}

function handleCellTap(cell) {
  // Don't select already found cells
  if (cell.classList.contains("found")) return;

  // If already selected, deselect
  if (cell.classList.contains("selected")) {
    const index = gameState.wordSearchGame.selectedCells.indexOf(cell);
    if (index === gameState.wordSearchGame.selectedCells.length - 1) {
      // Only allow deselecting the last tapped cell
      cell.classList.remove("selected");
      cell.style.background = "var(--color-bg-1)";
      cell.style.color = "";
      gameState.wordSearchGame.selectedCells.pop();
      gameState.wordSearchGame.currentWord =
        gameState.wordSearchGame.selectedCells
          .map((c) => c.dataset.letter)
          .join("");
    }
    return;
  }

  // Add to selection
  gameState.wordSearchGame.selectedCells.push(cell);
  gameState.wordSearchGame.currentWord += cell.dataset.letter;
  cell.classList.add("selected");
  cell.style.background = "var(--color-primary)";
  cell.style.color = "white";
}

function clearWordSelection() {
  gameState.wordSearchGame.selectedCells.forEach((cell) => {
    if (!cell.classList.contains("found")) {
      cell.classList.remove("selected");
      cell.style.background = "var(--color-bg-1)";
      cell.style.color = "";
    }
  });
  gameState.wordSearchGame.selectedCells = [];
  gameState.wordSearchGame.currentWord = "";
}

function submitWord() {
  const selectedWord = gameState.wordSearchGame.currentWord;
  const selectedWordReverse = selectedWord.split("").reverse().join("");

  let foundWord = null;
  if (
    wordSearchWords.includes(selectedWord) &&
    !gameState.wordSearchGame.foundWords.has(selectedWord)
  ) {
    foundWord = selectedWord;
  } else if (
    wordSearchWords.includes(selectedWordReverse) &&
    !gameState.wordSearchGame.foundWords.has(selectedWordReverse)
  ) {
    foundWord = selectedWordReverse;
  }

  if (foundWord) {
    gameState.wordSearchGame.foundWords.add(foundWord);
    gameState.wordSearchGame.selectedCells.forEach((cell) => {
      cell.classList.remove("selected");
      cell.classList.add("found");
      cell.style.background = "var(--color-success)";
      cell.style.color = "white";
    });

    const wordItem = document.querySelector(`[data-word="${foundWord}"]`);
    if (wordItem) {
      wordItem.style.background = "var(--color-success)";
      wordItem.style.color = "white";
      wordItem.style.textDecoration = "line-through";
    }

    gameState.wordSearchGame.selectedCells = [];
    gameState.wordSearchGame.currentWord = "";

    updateWordsFoundCount();
    createConfetti();

    if (gameState.wordSearchGame.foundWords.size === wordSearchWords.length) {
      setTimeout(() => completeWordSearch(), 1000);
    }
  } else {
    // Wrong word - clear selection
    alert("Not a valid word! Try again.");
    clearWordSelection();
  }
}

function createWordsList() {
  const list = document.getElementById("wordsList");
  list.innerHTML = "";
  list.style.display = "flex";
  list.style.flexWrap = "wrap";
  list.style.gap = "10px";
  list.style.justifyContent = "center";

  wordSearchWords.forEach((word) => {
    const wordItem = document.createElement("div");
    wordItem.textContent = word;
    wordItem.dataset.word = word;
    wordItem.style.padding = "8px 16px";
    wordItem.style.background = "var(--color-bg-1)";
    wordItem.style.borderRadius = "15px";
    wordItem.style.fontWeight = "600";
    wordItem.style.fontSize = "14px";
    list.appendChild(wordItem);
  });
}

function updateWordsFoundCount() {
  document.getElementById(
    "wordsFound"
  ).textContent = `Found: ${gameState.wordSearchGame.foundWords.size}/${wordSearchWords.length}`;
}

function completeWordSearch() {
  gameState.completedGames.wordSearch = true;
  gameState.collectedNumbers.push(4);
  showCompletionPage("Word Search", 4);
}

/* ========================================
   SHARED FUNCTIONS
   ======================================== */

function showCompletionPage(gameName, number) {
  document.getElementById(
    "completionText"
  ).textContent = `You've mastered ${gameName}!`;
  document.getElementById("revealedNumber").textContent = number;
  showPage("completionPage");
  createConfetti();
}

/* ========================================
   EVENT LISTENERS
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Home page
  document.getElementById("startBtn").addEventListener("click", () => {
    showPage("gameSelectionPage");
    updateGameSelection();
  });

  // Game selection
  document
    .getElementById("selectIncoherentBtn")
    .addEventListener("click", () => {
      showPage("incoherentPage");
      initIncoherentGame();
    });

  document
    .getElementById("selectCrosswordBtn")
    .addEventListener("click", () => {
      showPage("crosswordPage");
      initCrosswordGame();
    });

  document.getElementById("selectEmojiBtn").addEventListener("click", () => {
    showPage("emojiPage");
    initEmojiGame();
  });

  document
    .getElementById("selectWordSearchBtn")
    .addEventListener("click", () => {
      showPage("wordSearchPage");
      initWordSearch();
    });

  // Incoherent game
  document.getElementById("submitBtn").addEventListener("click", submitAnswer);
  document.getElementById("hintBtn").addEventListener("click", toggleHint);
  document.getElementById("nextBtn").addEventListener("click", nextPuzzle);
  document.getElementById("answerInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") submitAnswer();
  });

  // Crossword game
  document
    .getElementById("checkCrosswordBtn")
    .addEventListener("click", checkCrossword);
  document
    .getElementById("clearCrosswordBtn")
    .addEventListener("click", clearCrossword);

  // Word search game - tap mode
  document
    .getElementById("clearSelectionBtn")
    .addEventListener("click", clearWordSelection);
  document
    .getElementById("submitWordBtn")
    .addEventListener("click", submitWord);

  // Completion
  document
    .getElementById("backToSelectionBtn")
    .addEventListener("click", () => {
      showPage("gameSelectionPage");
      updateGameSelection();
    });
});
