let cue = {
    active: false,
    angle: 0,
    length: 150,
    force: 0,
    maxForce: 0.1,
    powerScale: 0.005
};

function drawCue(ball) {
    // Skip drawing if no cue ball or cue is inactive
    if (!ball || !cue.active) return;

    // Calculate the angle between cue ball and mouse position
    let pos = ball.body.position;
    cue.angle = atan2(mouseY - pos.y, mouseX - pos.x);

    // Determine how far the cue should be drawn back based on mouse distance
    let distOffset = constrain(dist(mouseX, mouseY, pos.x, pos.y) * 0.15, 0, 30);

    // Calculate the start and end positions of the cue stick line
    let x1 = pos.x - cos(cue.angle) * (ball.r + distOffset);
    let y1 = pos.y - sin(cue.angle) * (ball.r + distOffset);
    let x2 = pos.x - cos(cue.angle) * (cue.length + ball.r + distOffset);
    let y2 = pos.y - sin(cue.angle) * (cue.length + ball.r + distOffset);

    // Draw the cue stick as a yellow line
    stroke(255, 204, 0);
    strokeWeight(4);
    line(x1, y1, x2, y2);
}

function shootCue(ball) {
    // Skip shooting if no ball or cue is inactive
    if (!ball || !cue.active) return;

    let pos = ball.body.position;
    // Compute distance from mouse to cue ball and map it to force magnitude
    let distance = constrain(dist(mouseX, mouseY, pos.x, pos.y), 0, 30);
    let forceMagnitude = min(distance * cue.powerScale, cue.maxForce);
    // Convert polar force to x and y components
    let fx = cos(cue.angle) * forceMagnitude;
    let fy = sin(cue.angle) * forceMagnitude;

    // Apply the calculated force to the cue ball
    Matter.Body.applyForce(ball.body, pos, { x: fx, y: fy });
    cue.active = false;
}