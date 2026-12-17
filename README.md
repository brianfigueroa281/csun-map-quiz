# CSUN Map Quiz

A map quiz for the CSUN campus that I made with the Google Maps JavaScript API and jQuery.

Live demo: https://brianfigueroa281.github.io/csun-map-quiz/

The game asks you where 5 buildings are on campus. You double click the map where you think the building is. If you get it right the building shows up in a green box. If you get it wrong the right spot shows up in a red box. At the end it tells you how many you got right.

## Locations

- Donald Bianchi Planetarium (the required one)
- Oviatt Library
- Jacaranda Hall
- Sierra Hall
- Campus Store (Bookstore)

## Features

- Double click to guess, green box for right and red box for wrong
- Panning and zooming are turned off so you can't move the map around
- Building labels are hidden so the answers aren't on the map
- Timer that keeps track of how fast you finish
- High score that saves in your browser (most correct wins, faster time breaks a tie)
- The answer boxes fade in and the map shakes when you get one wrong
- Questions come in a random order every game
- Play Again button

## How to run it

1. Download or clone this repo
2. Open the folder in VS Code
3. Right click `index.html` and pick "Open with Live Server"

You can also just open `index.html` in Chrome.

You need your own Google Maps API key. Put it in `index.html` where the Google Maps script is.

## Files

- `index.html` - the page layout
- `style.css` - colors and the shake animation
- `app.js` - the game code (locations, checking answers, timer, high score)

## Built with

- JavaScript
- jQuery
- Google Maps JavaScript API
- HTML and CSS

Brian Figueroa
