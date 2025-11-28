const BALL_DIAMETER = 1400 / 36;
const BALL_RADIUS = BALL_DIAMETER / 2;

const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;

let lastPottedWasColor = false;
let showMenu = true;
let engine, world;
let cueBallPlaced = true;
let cueBall = null;
let pocketRadius;

// Global log messages array for scoreboard/log panel
let logMessages = [];
let lastFoulState = false;

// Setup
function setup() {
    createCanvas(1400, 600);

    pocketRadius = BALL_RADIUS * 1.5;

    pockets = [
        {x: 0, y: 0},
        {x: width / 2, y: 0},
        {x: width, y: 0},
        {x: 0, y: height},
        {x: width / 2, y: height},
        {x: width, y: height},
    ];

    engine = Engine.create();
    world = engine.world;
    engine.world.gravity.y = 0;

    const tableWidth = 1200;
    initTable(tableWidth, height);
    registerCollisionHandler(engine);
}

function draw() {
    background(0);
    drawTable();
    Engine.update(engine);

    // Original foul logging logic: one message per foul
    if (isFoul() && !lastFoulState) {
        logMessages.unshift("Foul occurred! -4 points");
        console.log("Foul occurred! -4 points");
        lastFoulState = true;
    }
    if (!isFoul()) {
        lastFoulState = false;
    }

    // Draw scoreboard panel showing score, next ball, and foul status
    fill(30);
    noStroke();
    rect(1200, 0, 220, height);

    // Scoreboard text
    fill(255);
    textSize(18);
    textAlign(LEFT, TOP);
    text("SCOREBOARD", 1210, 20);
    textSize(16);
    text("Score: " + getScore(), 1210, 60);
    text("Next: " + getExpected(), 1210, 90);
    if (isFoul()) {
        fill(255, 0, 0);
        text("FOUL!", 1210, 120);
    }

    // Render all active balls
    for (let b of balls) {
        b.show();
    }

    // Instruction text
    fill(255);
    textSize(16);
    textAlign(CENTER, TOP);
    text("Press 1, 2, or 3 to switch game modes | Press R to reset", width / 4.5, 10);

    // Display cue and prediction lines only when cue ball is nearly stationary
    cue.active = true;
    if (cueBall && cue.active && Math.sqrt(cueBall.body.velocity.x ** 2 + cueBall.body.velocity.y ** 2) < 0.1) {
        drawAimingLine(cueBall);
        drawPredictionLine(cueBall, balls, tableWalls);
    }
    noStroke();
    if (cueBall && cue.active && Math.sqrt(cueBall.body.velocity.x ** 2 + cueBall.body.velocity.y ** 2) < 0.1) {
        drawCue(cueBall);
    }

    // Check if any ball has been potted into a pocket
    for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        const pos = b.body.position;
        for (let p of pockets) {
        if (dist(pos.x, pos.y, p.x, p.y) < pocketRadius) {
            World.remove(world, b.body);
            // When cueball is being potted
            if (b.type === 'white') {
            cueBall = null;
            cueBallPlaced = false;
            logMessages.unshift("Cue ball potted! Place it again in the D zone.");
            console.log("Cue ball potted! Place it again in the D zone.");
            // When other balls are potted
            } else {
            let scoreChange = 0;
            if (b.type === 'red') {
                scoreChange = 1;
            } else {
                scoreChange = getScoreByColor(b.type);
            }
            logMessages.unshift(`${capitalize(b.type)} ball potted (+${scoreChange} pts)`);
            console.log(`${capitalize(b.type)} ball potted (+${scoreChange} pts)`);

            // Check if two colored balls were potted consecutively
            if (b.type !== 'red') {
                if (lastPottedWasColor) {
                    logMessages.unshift("Foul detected! Two colored balls potted in a row!");
                    console.log("Foul detected! Two colored balls potted in a row!");
                    logMessages.unshift("Foul occurred! -4 points");
                    console.log("Foul occurred! -4 points");
                }
                lastPottedWasColor = true;
            } else {
                lastPottedWasColor = false;
            }

            // Re-spot colored balls according to rules
            if (b.type !== 'red' && b.type !== 'white') {
                const spot = colorSpotMap[b.type]();
                let newPos;
                if (isPositionFree(spot.x, spot.y, BALL_RADIUS)) {
                newPos = spot;
                } else {
                newPos = findNearestFreeSpot(spot.x, spot.y, BALL_RADIUS);
                }

                if (newPos) {
                balls.push(new Ball(newPos.x, newPos.y, BALL_RADIUS, b.type));
                logMessages.unshift(`${capitalize(b.type)} ball re-spotted.`);
                console.log(`${capitalize(b.type)} ball re-spotted.`);
                } else {
                logMessages.unshift(`${capitalize(b.type)} ball could not be re-spotted.`);
                console.log(`${capitalize(b.type)} ball could not be re-spotted.`);
                }
            }
            }
            balls.splice(i, 1);
            break;
        }
        }
    }

    // Display recent game events and logs
    noStroke();
    fill(255);
    textSize(14);
    textAlign(LEFT, TOP);
    text("Logs:", 1210, 160);
    for (let i = 0; i < Math.min(logMessages.length, 8); i++) {
        text(logMessages[i], 1210, 180 + i * 40, 200);
    }

    // Show welcome screen until game start
    if (showMenu) {
        fill(255, 100);
        rect(0, 0, width, height);
        fill(0);
        textAlign(CENTER, CENTER);
        textSize(32);
        text("Welcome to Snooker Game", width / 2, height / 2 - 40);
        textSize(20);
        text("Press any key or click to start...", width / 2, height / 2 + 20);
        return;
    }
}


// Utility functions
// Function to capitalize the first letter of a string used in log messages
function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// Standard color spot positions for re-spotting balls
const colorSpotMap = {
    yellow: () => ({x: tableWidth / 4, y: height / 2 - width / 8 * 0.9}),
    brown: () => ({x: tableWidth / 4, y: height / 2}),
    green: () => ({x: tableWidth / 4, y: height / 2 + width / 8 * 0.9}),
    blue: () => ({x: tableWidth / 2, y: height / 2}),
    pink: () => ({x: tableWidth / 2 + 100, y: height / 2}),
    black: () => ({x: tableWidth - 100, y: height / 2})
};

// Function to check if a position is free (not occupied by other balls)
function isPositionFree(x, y, radius) {
    for (let b of balls) {
        const d = dist(b.body.position.x, b.body.position.y, x, y);
        if (d < radius * 2) return false;
    }
    return true;
}

// Function to put the ball in the nearest free spot if the standard spot is occupied
function findNearestFreeSpot(x, y, radius) {
    const angles = [0, PI/4, PI/2, (3*PI)/4, PI, (5*PI)/4, (3*PI)/2, (7*PI)/4];
    for (let r = 0; r < 100; r += 5) {
        for (let a of angles) {
        let nx = x + cos(a) * r;
        let ny = y + sin(a) * r;
        if (isPositionFree(nx, ny, radius)) return { x: nx, y: ny };
        }
    }
    return null;
}


// function using keypress
function keyPressed() {
    // Handle game mode selection (1, 2, 3) and reset (R)
    if (showMenu) {
        showMenu = false;
        return;
    }
    if (key === '1') {
        logMessages.unshift("Mode 1 selected: Standard setup.");
        console.log("Mode 1 selected: Standard setup.");
        placeBalls(1);
    } else if (key === '2') {
        logMessages.unshift("Mode 2 selected: Reds only (random).");
        console.log("Mode 2 selected: Reds only (random).");
        placeBalls(2);
    } else if (key === '3') {
        logMessages.unshift("Mode 3 selected: Reds & colors (random).");
        console.log("Mode 3 selected: Reds & colors (random).");
        placeBalls(3);
    } else if (key === 'r' || key === 'R') {
        logMessages.unshift("Resetting game...");
        console.log("Resetting game...");
        if (typeof resetRules === "function") resetRules();
        cueBallPlaced = false;
        cueBall = null;

        // Clear all balls from table
        for (let b of balls) {
            World.remove(world, b.body);
        }
        balls = [];
        lastFoulState = false;
    }
}

function placeBalls(mode) {
    cue.active = false;
    cueBall = null;
    cueBallPlaced = false;

    // Remove all existing balls from Matter world
    for (let b of balls) {
        World.remove(world, b.body);
    }
    balls = [];

    if (mode === 1 || mode === 3) {
        // Place standard colored balls in D-zone
        const dCenterX = tableWidth / 4;
        const dCenterY = height / 2;
        const dRadius = width / 8;

        balls.push(new Ball(dCenterX, dCenterY - dRadius * 0.9, BALL_RADIUS, 'yellow'));
        balls.push(new Ball(dCenterX, dCenterY, BALL_RADIUS, 'brown'));
        balls.push(new Ball(dCenterX, dCenterY + dRadius * 0.9, BALL_RADIUS, 'green'));
        balls.push(new Ball(tableWidth / 2, height / 2, BALL_RADIUS, 'blue'));
        balls.push(new Ball(tableWidth / 2 + 100, height / 2, BALL_RADIUS, 'pink'));
        balls.push(new Ball(tableWidth - 100, height / 2, BALL_RADIUS, 'black'));
    }

    if (mode === 1) {
        cueBallPlaced = false;
        // Place red balls in triangle
        const startX = tableWidth / 2 + 150;
        const startY = height / 2;

        let offset = 2 * BALL_RADIUS + 2;
        let count = 0;

        for (let row = 0; row < 5; row++) {
            for (let col = 0; col <= row; col++) {
                let x = startX + row * offset;
                let y = startY - row * offset / 2 + col * offset;
                balls.push(new Ball(x, y, BALL_RADIUS, 'red'));
                count++;
                if (count >= 15) break;
            }
        if (count >= 15) break;
        }
    }

    if (mode === 2) {
        cueBallPlaced = false;

        // Place random red balls only
        for (let i = 0; i < 15; i++) {
            let x = random(tableWidth * 0.3, tableWidth * 0.9);
            let y = random(height * 0.2, height * 0.8);
            balls.push(new Ball(x, y, BALL_RADIUS, 'red'));
        }
    }

    if (mode === 3) {
        cueBallPlaced = false;

        // Place random red balls
        for (let i = 0; i < 15; i++) {
            let x = random(tableWidth * 0.3, tableWidth * 0.9);
            let y = random(height * 0.2, height * 0.8);
            balls.push(new Ball(x, y, BALL_RADIUS, 'red'));
        }

        // Place random colored balls
        const colors = ['yellow', 'green', 'brown', 'blue', 'pink', 'black'];
        for (let c of colors) {
            let x = random(tableWidth * 0.3, tableWidth * 0.9);
            let y = random(height * 0.2, height * 0.8);
            balls.push(new Ball(x, y, BALL_RADIUS, c));
        }
    }
}

// function using mousePressed
function mousePressed() {
    if (showMenu) {
        showMenu = false;
        return;
    }
    if (!cueBallPlaced) {
        const dCenterX = tableWidth / 4;
        const dCenterY = height / 2;
        const dRadius = width / 8;

        const distToCenter = dist(mouseX, mouseY, dCenterX, dCenterY);
        if (distToCenter <= dRadius) {
            balls.push(new Ball(mouseX, mouseY, BALL_RADIUS, 'white'));
            cueBallPlaced = true;
            cueBall = balls[balls.length - 1];
        }
    }
    if (cueBallPlaced && cueBall && cue.active) {
        const velocity = cueBall.body.velocity;
        const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
        if (speed < 0.1) {
            shootCue(cueBall);
        } else {
            logMessages.unshift("Cue ball is still moving!");
            console.log("Cue ball is still moving!");
        }
    }
}

/*
  Snooker Game Commentary

  This project is an interactive snooker simulation built using p5.js and Matter.js.
  The design focuses on realistic table setup, physics-based ball movement, and intuitive user interaction.

  The cue is controlled solely through mouse interaction. I chose this design for its simplicity and intuitiveness—
  users can easily align the cue visually by pointing the mouse and control shot strength by adjusting the distance
  from the cue ball. This mimics real-life snooker mechanics in a straightforward way. The cue’s power is calculated
  based on mouse distance and applied using Matter.Body.applyForce to the cue ball. This ensures that shot angles
  and physics behave realistically.

  The application includes three game modes:
    - Mode 1: All balls are placed in standard starting positions (except the cue ball).
    - Mode 2: Red balls are placed randomly across the table.
    - Mode 3: Red balls are randomized, while colored balls remain fixed.

  A scoring and rule system is integrated using a modular structure. It detects fouls (e.g., potted cue ball, two consecutive color pots),
  handles ball re-spotting, and maintains expected ball logic. The cue ball must be placed manually within the D zone before play.

  My unique extension involves predictive visual guides:
    - A yellow aiming line shows the current cue direction.
    - A red predictive line forecasts collisions with walls and other balls, including reflection angles.
    - After a predicted ball collision, a green line shows the path of the ball that would be hit.
    These features help visualize gameplay mechanics and were technically challenging to implement.

  Additional UI features include:
    - A transparent welcome overlay that fades on interaction.
    - A live log panel showing score changes, fouls, and event messages.
    - Keyboard controls for mode switching and resetting the game.

  The code is organized using modular files (e.g., sketch.js, ball.js, cue.js) and uses classes and functions for reuse.
  It includes comments, consistent styling, and clean logic for maintainability.
*/