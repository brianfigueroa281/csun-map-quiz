// Brian Figueroa
// CSUN map quiz project
// you double click where you think the building is and it tells you
// if you got it right (green box) or wrong (red box)

// variables

let map;                 // the google map
let drawnBoxes = [];     // keeps every rectangle so i can clear them on restart

let order = [];          // the order the questions come in (gets shuffled)
let current = 0;         // which question we are on
let correct = 0;
let incorrect = 0;
let waiting = false;     // stops double guesses while the box is animating

let startTime = 0;
let timerLoop = null;

// the 5 spots. the planetarium is the required one, the other 4 i picked.
// bounds is the box around each building (north/south = lat, east/west = lng)
const locations = [
  {
    name: "Donald Bianchi Planetarium",
    bounds: { north: 34.23935, south: 34.23877, east: -118.52815, west: -118.52880 }
  },
  {
    name: "Oviatt Library",
    bounds: { north: 34.24040, south: 34.23960, east: -118.52870, west: -118.52995 }
  },
  {
    name: "Jacaranda Hall",
    bounds: { north: 34.24165, south: 34.24060, east: -118.52810, west: -118.52975 }
  },
  {
    name: "Sierra Hall",
    bounds: { north: 34.23850, south: 34.23785, east: -118.53020, west: -118.53185 }
  },
  {
    name: "the Campus Store (Bookstore)",
    bounds: { north: 34.23780, south: 34.23695, east: -118.52760, west: -118.52875 }
  }
];


// sets up the map

// google calls this when the api is done loading (callback=initMap)
function initMap() {

  // hide the building and business labels, otherwise the quiz is way too easy
  const noLabels = [
    { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] }
  ];

  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.2393, lng: -118.5292 },
    zoom: 17,
    styles: noLabels,

    // turning off all the panning and zooming
    disableDefaultUI: true,
    draggable: false,
    zoomControl: false,
    scrollwheel: false,
    disableDoubleClickZoom: true,
    keyboardShortcuts: false,
    gestureHandling: "none"
  });

  // this is the main thing, listen for the double click on the map
  map.addListener("dblclick", function (event) {
    checkGuess(event.latLng);
  });

  showHighScore();
  startGame();
}


// game stuff

function startGame() {
  // reset everything
  current = 0;
  correct = 0;
  incorrect = 0;
  waiting = false;

  // take off any boxes from the last game
  for (let i = 0; i < drawnBoxes.length; i++) {
    drawnBoxes[i].setMap(null);
  }
  drawnBoxes = [];

  $("#questionList").empty();
  $("#finalScore").hide().empty();
  $("#playAgain").hide();

  // mix up the order so its not the same every time
  order = shuffle([0, 1, 2, 3, 4]);

  startTimer();
  askQuestion();
}

// puts the next question bar on the side panel
function askQuestion() {
  const place = locations[order[current]];

  $("#questionNum").text(current + 1);

  const bar = $("<div class='question'></div>").text("Where is " + place.name + "?");
  bar.hide();
  $("#questionList").append(bar);
  bar.slideDown(200);
}

// runs every time the user double clicks
function checkGuess(clickedSpot) {
  // game is over or still animating the last answer
  if (current >= locations.length || waiting) {
    return;
  }

  waiting = true;

  const place = locations[order[current]];
  const area = new google.maps.LatLngBounds(
    { lat: place.bounds.south, lng: place.bounds.west },
    { lat: place.bounds.north, lng: place.bounds.east }
  );

  // contains() tells me if the click was inside the building box
  const gotIt = area.contains(clickedSpot);

  let message;
  if (gotIt) {
    correct++;
    message = $("<div class='result right'>Your answer is correct!!</div>");
    drawBox(place.bounds, "#2e8b3a");
  } else {
    incorrect++;
    message = $("<div class='result wrong'>Sorry wrong location.</div>");
    drawBox(place.bounds, "#d22030");

    // shake the map a little
    $("#map").addClass("shake");
    setTimeout(function () {
      $("#map").removeClass("shake");
    }, 400);
  }

  $("#questionList").append(message);
  message.fadeIn(300);

  current++;

  // wait a sec so you can see the box, then go to the next one
  setTimeout(function () {
    waiting = false;
    if (current < locations.length) {
      askQuestion();
    } else {
      endGame();
    }
  }, 700);
}

// draws the answer box and fades it in (my animation)
function drawBox(bounds, color) {
  const box = new google.maps.Rectangle({
    strokeColor: color,
    strokeOpacity: 0.9,
    strokeWeight: 3,
    fillColor: color,
    fillOpacity: 0,
    map: map,
    bounds: bounds,
    clickable: false   // so the box doesnt block double clicks on the map
  });

  drawnBoxes.push(box);

  // fade the fill from 0 up to 0.4
  let opacity = 0;
  const fade = setInterval(function () {
    opacity += 0.05;
    box.setOptions({ fillOpacity: opacity });
    if (opacity >= 0.4) {
      clearInterval(fade);
    }
  }, 30);
}

function endGame() {
  const seconds = stopTimer();

  let html = correct + " Correct, " + incorrect + " Incorrect";
  html += "<div class='timeLine'>You finished in " + seconds.toFixed(1) + " seconds</div>";

  if (saveHighScore(correct, seconds)) {
    html += "<div class='newBest'>New high score!</div>";
  }

  $("#finalScore").html(html).fadeIn(500);
  $("#playAgain").fadeIn(500);
  showHighScore();
}


// timer

function startTimer() {
  clearInterval(timerLoop);
  startTime = Date.now();
  $("#timer").text("0.0");

  timerLoop = setInterval(function () {
    const secs = (Date.now() - startTime) / 1000;
    $("#timer").text(secs.toFixed(1));
  }, 100);
}

// stops the timer and gives back how many seconds it took
function stopTimer() {
  clearInterval(timerLoop);
  const secs = (Date.now() - startTime) / 1000;
  $("#timer").text(secs.toFixed(1));
  return secs;
}


// high score
// saved in localStorage so it stays after you refresh.
// more correct wins, if its a tie the faster time wins.

function getHighScore() {
  try {
    const saved = localStorage.getItem("csunMapQuizBest");
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
}

// returns true if this game is a new best
function saveHighScore(score, time) {
  const best = getHighScore();
  const isBetter = !best || score > best.score || (score === best.score && time < best.time);

  if (isBetter) {
    try {
      localStorage.setItem("csunMapQuizBest", JSON.stringify({ score: score, time: time }));
    } catch (e) {
      // localStorage can be blocked sometimes, not a big deal
    }
  }
  return isBetter;
}

function showHighScore() {
  const best = getHighScore();
  if (best) {
    $("#bestText").text(best.score + "/5 in " + best.time.toFixed(1) + "s");
  }
}


// other stuff

// basic shuffle so the questions come in a random order
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
  return list;
}

// play again button
$(document).ready(function () {
  $("#playAgain").on("click", function () {
    startGame();
  });
});
