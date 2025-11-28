// Game state object tracking score, expected ball type, and foul status
const state = {
    score: 0,
    expectedNext: 'red',
    foul: false
};

// Resets the game state to its initial conditions
function resetRules() {
    state.score = 0;
    state.expectedNext = 'red';
    state.foul = false;
}

// Returns the current player score
function getScore() {
    return state.score;
}

// Returns whether a foul has occurred
function isFoul() {
    return state.foul;
}

// Returns the type of ball the player is expected to hit next ('red' or 'color')
function getExpected() {
    return state.expectedNext;
}

// Evaluates if the correct ball was hit and updates the game state accordingly
function evaluateHit(hitColor) {
    if ((state.expectedNext === 'red' && hitColor === 'red') || (state.expectedNext === 'color' && hitColor !== 'red')) {
        state.score += (hitColor === 'red') ? 1 : getScoreByColor(hitColor);
        state.expectedNext = (hitColor === 'red') ? 'color' : 'red';
        state.foul = false;
    } else {
        state.foul = true;
        state.score -= 4;
        state.expectedNext = 'red';
    }
}

// Returns the point value of a colored ball based on its type
function getScoreByColor(color) {
    const scoreMap = {
        yellow: 2,
        green: 3,
        brown: 4,
        blue: 5,
        pink: 6,
        black: 7
    };
    return scoreMap[color] || 0;
}