// ----- Get all the elements from the page -----
var boardDiv   = document.getElementById("board");
var message    = document.getElementById("message");
var cardX      = document.getElementById("card-x");
var cardO      = document.getElementById("card-o");
var popup      = document.getElementById("popup");
var popupText  = document.getElementById("popup-text");
var popupIcon  = document.getElementById("popup-icon");

// ----- Game variables -----
var board = ["", "", "", "", "", "", "", "", ""];   // 9 boxes
var currentPlayer = "X";
var gameActive = true;
var vsComputer = false;      // false = 2 players mode
var firstPlayer = "X";       // who starts the round

var scoreX = 0;
var scoreO = 0;
var scoreDraw = 0;

// All 8 possible winning combinations
var winCombos = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],    // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8],    // columns
  [0, 4, 8], [2, 4, 6]                // diagonals
];

// ----- Create the 9 boxes -----
var cells = [];
for (var i = 0; i < 9; i++) {
  var cell = document.createElement("div");
  cell.className = "cell empty";
  cell.setAttribute("data-index", i);
  cell.addEventListener("click", cellClicked);
  boardDiv.appendChild(cell);
  cells.push(cell);
}

// ----- When a player clicks on a box -----
function cellClicked(event) {
  var index = event.target.getAttribute("data-index");

  // Do nothing if the box is filled or the game is over
  if (board[index] !== "" || !gameActive) {
    return;
  }
  makeMove(index);
}

// ----- Put X or O in a box -----
function makeMove(index) {
  board[index] = currentPlayer;
  cells[index].classList.remove("empty");
  cells[index].classList.add(currentPlayer.toLowerCase());

  // Check if somebody won
  var winLine = checkWinner();
  if (winLine) {
    endGame(winLine);
    return;
  }

  // Check for draw (all boxes filled)
  if (board.indexOf("") === -1) {
    endGame(null);
    return;
  }

  // Change the turn
  currentPlayer = (currentPlayer === "X") ? "O" : "X";
  showTurn();

  // If playing against the computer, it plays as O
  if (vsComputer && currentPlayer === "O") {
    gameActive = false;                 // block clicks while computer thinks
    message.textContent = "Computer is thinking...";
    setTimeout(computerMove, 600);
  }
}

// ----- Check all winning combinations -----
function checkWinner() {
  for (var i = 0; i < winCombos.length; i++) {
    var a = winCombos[i][0];
    var b = winCombos[i][1];
    var c = winCombos[i][2];

    if (board[a] !== "" && board[a] === board[b] && board[a] === board[c]) {
      return winCombos[i];
    }
  }
  return null;
}

// ----- Show whose turn it is -----
function showTurn() {
  boardDiv.className = "board turn-" + currentPlayer.toLowerCase();
  cardX.classList.toggle("turn", currentPlayer === "X");
  cardO.classList.toggle("turn", currentPlayer === "O");

  if (currentPlayer === "X") {
    message.textContent = (vsComputer ? "Your" : "Player X's") + " turn";
  } else {
    message.textContent = (vsComputer ? "Computer's" : "Player O's") + " turn";
  }
}

// ----- Game finished -----
function endGame(winLine) {
  gameActive = false;
  cardX.classList.remove("turn");
  cardO.classList.remove("turn");

  if (winLine) {
    // Highlight the 3 winning boxes
    for (var i = 0; i < winLine.length; i++) {
      cells[winLine[i]].classList.add("win");
    }

    var winnerName;
    if (currentPlayer === "X") {
      scoreX++;
      winnerName = vsComputer ? "You Win!" : "Player X Wins!";
    } else {
      scoreO++;
      winnerName = vsComputer ? "Computer Wins!" : "Player O Wins!";
    }
    message.textContent = winnerName;
    showPopup("🏆", winnerName);
  } else {
    scoreDraw++;
    message.textContent = "It's a Draw!";
    showPopup("🤝", "It's a Draw!");
  }
  updateScore();
}

// ----- Popup -----
function showPopup(icon, text) {
  // wait a little so the player can see the winning line
  setTimeout(function () {
    popupIcon.textContent = icon;
    popupText.textContent = text;
    popup.classList.add("show");
  }, 900);
}

// ----- Update the score numbers on the screen -----
function updateScore() {
  document.getElementById("score-x").textContent = scoreX;
  document.getElementById("score-o").textContent = scoreO;
  document.getElementById("score-d").textContent = scoreDraw;
}

// ----- Start a new round -----
function newGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  popup.classList.remove("show");

  // The starting player changes every round
  firstPlayer = (firstPlayer === "X") ? "O" : "X";
  currentPlayer = firstPlayer;

  for (var i = 0; i < 9; i++) {
    cells[i].className = "cell empty";
  }
  showTurn();

  // If the computer starts the round
  if (vsComputer && currentPlayer === "O") {
    gameActive = false;
    message.textContent = "Computer is thinking...";
    setTimeout(computerMove, 600);
  }
}

// ----- Reset score and start from the beginning -----
function resetScore() {
  scoreX = 0;
  scoreO = 0;
  scoreDraw = 0;
  updateScore();
  firstPlayer = "O";       // newGame() will change it to X
  newGame();
}

// =====================================================
//   COMPUTER PLAYER (simple logic)
//   1. If it can win, it wins
//   2. If the player can win, it blocks him
//   3. Else take the center
//   4. Else take a corner
//   5. Else take any empty box
// =====================================================
function computerMove() {
  gameActive = true;

  var move = findWinningMove("O");                // step 1
  if (move === -1) move = findWinningMove("X");   // step 2

  if (move === -1 && board[4] === "") move = 4;   // step 3

  if (move === -1) {                              // step 4
    var corners = [0, 2, 6, 8];
    var freeCorners = [];
    for (var i = 0; i < corners.length; i++) {
      if (board[corners[i]] === "") freeCorners.push(corners[i]);
    }
    if (freeCorners.length > 0) {
      move = freeCorners[Math.floor(Math.random() * freeCorners.length)];
    }
  }

  if (move === -1) {                              // step 5
    for (var j = 0; j < 9; j++) {
      if (board[j] === "") { move = j; break; }
    }
  }

  makeMove(move);
}

// Find a box where the given player can win in the next move
function findWinningMove(player) {
  for (var i = 0; i < winCombos.length; i++) {
    var line = winCombos[i];
    var count = 0;
    var emptyBox = -1;

    for (var j = 0; j < 3; j++) {
      if (board[line[j]] === player) count++;
      if (board[line[j]] === "") emptyBox = line[j];
    }

    if (count === 2 && emptyBox !== -1) {
      return emptyBox;
    }
  }
  return -1;
}

// ----- Mode buttons -----
function setMode(computerMode) {
  vsComputer = computerMode;
  document.getElementById("btn-pvp").classList.toggle("active", !computerMode);
  document.getElementById("btn-cpu").classList.toggle("active", computerMode);
  document.getElementById("name-x").textContent = computerMode ? "YOU" : "PLAYER X";
  document.getElementById("name-o").textContent = computerMode ? "COMPUTER" : "PLAYER O";
  resetScore();
}

document.getElementById("btn-pvp").addEventListener("click", function () { setMode(false); });
document.getElementById("btn-cpu").addEventListener("click", function () { setMode(true); });

// ----- Other buttons -----
document.getElementById("btn-new").addEventListener("click", newGame);
document.getElementById("btn-reset").addEventListener("click", resetScore);
document.getElementById("popup-btn").addEventListener("click", newGame);