// ------------------------------
// GLOBAL GAME STATE
// ------------------------------
let timerInterval = null;
let timeLeft = 0;

let clicks = 0;
let matchedPairs = 0;
let totalPairs = 0;

let lockBoard = false;

// Difficulty settings
const difficultySettings = {
  easy: { pairs: 3, time: 60 },
  medium: { pairs: 6, time: 90 },
  hard: { pairs: 9, time: 120 },
};

// ------------------------------
// STATUS BAR UPDATE
// ------------------------------
function updateStatus() {
  $("#clicks").text(`Clicks: ${clicks}`);
  $("#pairsMatched").text(`Matched: ${matchedPairs}`);
  $("#pairsLeft").text(`Pairs Left: ${totalPairs - matchedPairs}`);
  $("#totalPairs").text(`Total Pairs: ${totalPairs}`);
  $("#timer").text(`Time: ${timeLeft}`);
}

// ------------------------------
// TIMER
// ------------------------------
function startTimer(seconds) {
  timeLeft = seconds;
  updateStatus();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateStatus();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      endGame(false); // lose
    }
  }, 1000);
}

// ------------------------------
// END GAME (WIN / LOSE)
// ------------------------------
function endGame(win) {
  clearInterval(timerInterval);
  lockBoard = true;
  $(".card").off("click");

  if (win) {
    alert("🎉 You Win! All Pokémon matched.");
  } else {
    alert("⛔ Game Over! Time ran out.");
  }
}

// ------------------------------
// FETCH RANDOM POKEMON
// ------------------------------
async function getRandomPokemonImages(pairCount) {
  const ids = new Set();

  while (ids.size < pairCount) {
    ids.add(Math.floor(Math.random() * 1025) + 1);
  }

  const images = [];

  for (let id of ids) {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();
    images.push(data.sprites.other["official-artwork"].front_default);
  }

  return images;
}

// ------------------------------
// BUILD CARD GRID
// ------------------------------
function buildGrid(images) {
  const grid = $("#game_grid");
  grid.empty();

  const cards = [];

  images.forEach((img, index) => {
    cards.push({ id: index, img });
    cards.push({ id: index, img }); // duplicate for matching pair
  });

  // Shuffle
  cards.sort(() => Math.random() - 0.5);

  // Render
  cards.forEach((card, i) => {
    grid.append(`
      <div class="card" data-id="${card.id}">
        <img id="img${i}" class="front_face" src="${card.img}">
        <img class="back_face" src="back.webp">
      </div>
    `);
  });
}

// ------------------------------
//  setup() FUNCTION
// ------------------------------
function setup() {
  let firstCard = undefined;
  let secondCard = undefined;
  let lockBoard = false;

  $(".card").on("click", function () {
    // Prevent clicking same card twice
    if (firstCard && this === $(firstCard).parent()[0]) return;

    // Prevent clicking matched cards
    if ($(this).hasClass("matched")) return;

    // Prevent clicking while flipping
    if (lockBoard) return;

    $(this).addClass("flip");

    if (!firstCard) {
      firstCard = $(this).find(".front_face")[0];
      return;
    }

    secondCard = $(this).find(".front_face")[0];
    lockBoard = true;

    // MATCH
    if (firstCard.src === secondCard.src) {
      console.log("match");

      // Disable clicking on matched cards
      $(`#${firstCard.id}`).parent().addClass("matched").off("click");
      $(`#${secondCard.id}`).parent().addClass("matched").off("click");

      matchedPairs++;
      updateStatus();

      resetTurn();
      // WIN CHECK
      if (matchedPairs === totalPairs) {
        endGame(true);
      }
    }

    // NO MATCH
    else {
      console.log("no match");

      setTimeout(() => {
        $(`#${firstCard.id}`).parent().removeClass("flip");
        $(`#${secondCard.id}`).parent().removeClass("flip");
        resetTurn();
      }, 1000);
    }
  });

  function resetTurn() {
    firstCard = undefined;
    secondCard = undefined;
    lockBoard = false;
  }
}

// ------------------------------
// POWER-UP: REVEAL ALL CARDS
// ------------------------------
function activatePowerUp() {
  $(".card").addClass("flip");

  setTimeout(() => {
    $(".card").not(".matched").removeClass("flip");
  }, 2000);
}

// ------------------------------
// THEME SWITCHER
// ------------------------------
function applyTheme() {
  const theme = $("#theme").val();
  $("body").removeClass("light dark").addClass(theme);
}

// ------------------------------
// START GAME
// ------------------------------
async function startGame() {
  clearInterval(timerInterval);

  const difficulty = $("#difficulty").val();
  const settings = difficultySettings[difficulty];

  clicks = 0;
  matchedPairs = 0;
  totalPairs = settings.pairs;
  lockBoard = false;

  updateStatus();

  const images = await getRandomPokemonImages(settings.pairs);
  buildGrid(images);

  setup(); // attach your flip logic
  startTimer(settings.time);
}

// ------------------------------
// RESET GAME
// ------------------------------
function resetGame() {
  startGame();
}

// ------------------------------
// EVENT LISTENERS
// ------------------------------
$(document).ready(() => {
  $("#startBtn").on("click", startGame);
  $("#resetBtn").on("click", resetGame);
  $("#theme").on("change", applyTheme);
  $("#powerUpBtn").on("click", activatePowerUp);
});
