// Brian Figueroa
// CSUN map quiz project
// you double click where you think the building is and it tells you
// if you got it right (green box) or wrong (red box)

// variables

let map;                 // the google map
let drawnBoxes = [];     // keeps every rectangle so i can clear them on restart

let order = [];          // the order the questions come in (gets shuffled)
let current = 0;         // which question we are on
let correct = 0;   // how many they got right
let incorrect = 0;   // how many they got wrong
let waiting = false;     // stops double guesses while the box is animating

let startTime = 0;   // when the timer started (in ms)
let timerLoop = null;   // holds the setInterval so i can stop it later

// the 5 spots. the planetarium is the required one, the other 4 i picked.
// bounds is the box around each building (north/south = lat, east/west = lng)
const locations = [   // array of objects, one object per building
  {
    name: "Donald Bianchi Planetarium",   // the text that shows in the question
    bounds: { north: 34.23935, south: 34.23877, east: -118.52815, west: -118.52880 }   // the box edges around the building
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
  const noLabels = [   // map styles that turn labels off
    { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] }
  ];

  map = new google.maps.Map(document.getElementById("map"), {   // makes the map inside the #map div
    center: { lat: 34.2393, lng: -118.5292 },   // middle of campus
    zoom: 17,   // close enough to see the buildings
    styles: noLabels,   // use my no labels style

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
  map.addListener("dblclick", function (event) {   // event has the spot that got clicked
    checkGuess(event.latLng);   // send that spot to checkGuess
  });

  showHighScore();   // show the saved high score if there is one
  startGame();   // start the first game
}


// game stuff

function startGame() {
  // reset everything
  current = 0;   // back to question 1
  correct = 0;   // score back to 0
  incorrect = 0;
  waiting = false;

  // take off any boxes from the last game
  for (let i = 0; i < drawnBoxes.length; i++) {   // loop through every box i drew
    drawnBoxes[i].setMap(null);   // take it off the map
  }
  drawnBoxes = [];   // empty the array too

  $("#questionList").empty();   // clear the old questions and answers
  $("#finalScore").hide().empty();   // hide the final score
  $("#playAgain").hide();   // hide the button till the game ends

  // mix up the order so its not the same every time
  order = shuffle([0, 1, 2, 3, 4]);

  startTimer();   // timer starts at 0
  askQuestion();   // show the first question
}

// puts the next question bar on the side panel
function askQuestion() {
  const place = locations[order[current]];   // grab the building object for this question

  $("#questionNum").text(current + 1);   // update the question number (+1 since it starts at 0)

  const bar = $("<div class='question'></div>").text("Where is " + place.name + "?");   // make a new question bar with the building name
  bar.hide();   // hide it first so it can slide in
  $("#questionList").append(bar);   // add it to the sidebar
  bar.slideDown(200);   // slide it down (animation)
}

// runs every time the user double clicks
function checkGuess(clickedSpot) {
  // game is over or still animating the last answer
  if (current >= locations.length || waiting) {
    return;
  }

  waiting = true;   // lock it till the next question shows

  const place = locations[order[current]];   // the building they should have clicked
  const area = new google.maps.LatLngBounds(   // turn my bounds into a google maps box
    { lat: place.bounds.south, lng: place.bounds.west },
    { lat: place.bounds.north, lng: place.bounds.east }
  );

  // contains() tells me if the click was inside the building box
  const gotIt = area.contains(clickedSpot);

  let message;
  if (gotIt) {
    correct++;   // add one to the right count
    message = $("<div class='result right'>Your answer is correct!!</div>");   // green message (right class)
    drawBox(place.bounds, "#2e8b3a");   // draw the box in green
  } else {
    incorrect++;   // add one to the wrong count
    message = $("<div class='result wrong'>Sorry wrong location.</div>");   // red message (wrong class)
    drawBox(place.bounds, "#d22030");   // draw the right spot in red

    // shake the map a little
    $("#map").addClass("shake");   // add the shake class from style.css
    setTimeout(function () {
      $("#map").removeClass("shake");
    }, 400);   // 400ms = same as the animation
  }

  $("#questionList").append(message);   // add the message under the question
  message.fadeIn(300);   // fade it in

  current++;   // move to the next object in the array

  // wait a sec so you can see the box, then go to the next one
  setTimeout(function () {
    waiting = false;
    if (current < locations.length) {   // still more questions left
      askQuestion();   // ask the next one
    } else {
      endGame();   // that was the last one
    }
  }, 700);   // 0.7 seconds
}

// draws the answer box and fades it in (my animation)
function drawBox(bounds, color) {
  const box = new google.maps.Rectangle({   // google maps rectangle
    strokeColor: color,   // border color
    strokeOpacity: 0.9,
    strokeWeight: 3,
    fillColor: color,   // fill color (green or red)
    fillOpacity: 0,   // starts invisible so it can fade in
    map: map,   // put it on my map
    bounds: bounds,   // where the box goes
    clickable: false   // so the box doesnt block double clicks on the map
  });

  drawnBoxes.push(box);   // save it so play again can remove it

  // fade the fill from 0 up to 0.4
  let opacity = 0;
  const fade = setInterval(function () {   // repeat this function over and over
    opacity += 0.05;   // a little more each time
    box.setOptions({ fillOpacity: opacity });   // change the box fill on the map
    if (opacity >= 0.4) {   // stop at 0.4 so you can still see the map
      clearInterval(fade);   // stop the loop
    }
  }, 30);   // runs every 30ms
}

function endGame() {
  const seconds = stopTimer();   // stop the timer and get the time

  let html = correct + " Correct, " + incorrect + " Incorrect";   // the big score text
  html += "<div class='timeLine'>You finished in " + seconds.toFixed(1) + " seconds</div>";   // show how long it took

  if (saveHighScore(correct, seconds)) {   // check if this beat the high score
    html += "<div class='newBest'>New high score!</div>";
  }

  $("#finalScore").html(html).fadeIn(500);   // put the score in and fade it in
  $("#playAgain").fadeIn(500);   // show the play again button
  showHighScore();   // update the high score line
}


// timer

function startTimer() {
  clearInterval(timerLoop);   // stop any old timer first
  startTime = Date.now();   // save when we started
  $("#timer").text("0.0");   // reset the timer text

  timerLoop = setInterval(function () {
    const secs = (Date.now() - startTime) / 1000;   // how many seconds since start
    $("#timer").text(secs.toFixed(1));   // show it with 1 decimal
  }, 100);   // update every 0.1 seconds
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
    const saved = localStorage.getItem("csunMapQuizBest");   // get the saved score from the browser
    return saved ? JSON.parse(saved) : null;   // turn the text back into an object
  } catch (e) {
    return null;   // nothing saved or storage blocked
  }
}

// returns true if this game is a new best
function saveHighScore(score, time) {
  const best = getHighScore();
  const isBetter = !best || score > best.score || (score === best.score && time < best.time);   // first game, more right, or same score but faster

  if (isBetter) {
    try {
      localStorage.setItem("csunMapQuizBest", JSON.stringify({ score: score, time: time }));   // save it as text
    } catch (e) {
      // localStorage can be blocked sometimes, not a big deal
    }
  }
  return isBetter;
}

function showHighScore() {
  const best = getHighScore();   // get the saved score
  if (best) {
    $("#bestText").text(best.score + "/5 in " + best.time.toFixed(1) + "s");   // show it at the bottom of the sidebar
  }
}


// other stuff

// basic shuffle so the questions come in a random order
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {   // start at the end and go backwards
    const j = Math.floor(Math.random() * (i + 1));   // random spot from 0 to i
    const temp = list[i];   // swap the two numbers
    list[i] = list[j];
    list[j] = temp;
  }
  return list;   // give back the shuffled list
}

// play again button
$(document).ready(function () {   // wait for the page to load
  $("#playAgain").on("click", function () {   // when play again gets clicked
    startGame();   // start over
  });
});
