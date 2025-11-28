function drawAimingLine(cueBall) {
    if (!cueBall) return;

    const pos = cueBall.body.position;
    const dx = mouseX - pos.x;
    const dy = mouseY - pos.y;
    const len = Math.min(200, dist(mouseX, mouseY, pos.x, pos.y));
    const angle = atan2(dy, dx);
    const tx = pos.x + cos(angle) * len;
    const ty = pos.y + sin(angle) * len;

    stroke(255, 255, 0, 100);
    strokeWeight(2);
    line(pos.x, pos.y, tx, ty);
}

// Draws the predicted shot path from the cue ball including collisions with walls and balls
function drawPredictionLine(cueBall, balls, walls) {
    if (!cueBall) return;

    let nearestWallSegment = null;
    let nearestBall = null;

    const start = cueBall.body.position;

    // Calculate incident vector and projected direction
    const dx = mouseX - start.x;
    const dy = mouseY - start.y;
    const incidentVec = createVector(dx, dy).normalize();
    const angle = atan2(dy, dx);

    const len = 1000;
    const endX = start.x + cos(angle) * len;
    const endY = start.y + sin(angle) * len;

    let nearestHit = null;
    let minDist = Infinity;

    // Find nearest intersecting ball along the projected shot
    for (let b of balls) {
        if (b === cueBall) continue;

        const hit = lineCircleIntersection(start.x, start.y, endX, endY, b.body.position.x, b.body.position.y, b.r);
        if (hit) {
            const d = dist(start.x, start.y, hit.x, hit.y);
            if (d < minDist) {
                minDist = d;
                nearestHit = hit;
                nearestBall = b;
            }
        }
    }

    // Find nearest wall intersection if no ball is hit first
    for (let wall of walls) {
        if (!wall || !wall.bounds) continue;

        const vertices = wall.vertices;
        for (let i = 0; i < vertices.length; i++) {
            const v1 = vertices[i];
            const v2 = vertices[(i + 1) % vertices.length];
            const hit = lineLineIntersection(start.x, start.y, endX, endY, v1.x, v1.y, v2.x, v2.y);
            if (hit) {
                const d = dist(start.x, start.y, hit.x, hit.y);
                if (d < minDist) {
                    minDist = d;
                    nearestHit = hit;
                    nearestWallSegment = { x1: v1.x, y1: v1.y, x2: v2.x, y2: v2.y };
                }
            }
        }
    }

    // Draw primary prediction line and collision point marker
    stroke(0, 255, 255, 100);
    strokeWeight(2);
    if (nearestHit) {
        line(start.x, start.y, nearestHit.x, nearestHit.y);
        fill(0, 255, 255);
        noStroke();
        ellipse(nearestHit.x, nearestHit.y, 8);
    } else {
        line(start.x, start.y, endX, endY);
    }

    // Draw reflection off wall if collision occurs
    if (nearestHit && nearestWallSegment && incidentVec) {
        const wallDx = nearestWallSegment.x2 - nearestWallSegment.x1;
        const wallDy = nearestWallSegment.y2 - nearestWallSegment.y1;
        const wallVec = createVector(wallDx, wallDy).normalize();
        const normal = createVector(-wallVec.y, wallVec.x).normalize(); // perpendicular to wall
        const dot = incidentVec.dot(normal);
        const reflect = p5.Vector.sub(incidentVec, p5.Vector.mult(normal, 2 * dot));
        const rx = nearestHit.x + reflect.x * 80;
        const ry = nearestHit.y + reflect.y * 80;

        // Draw the reflection line for cue ball
        stroke(255, 0, 0, 100);
        strokeWeight(2);
        line(nearestHit.x, nearestHit.y, rx, ry);
    }

    // Draw reflection off ball and predicted motion of the hit ball
    if (nearestHit && nearestBall && incidentVec && !nearestWallSegment) {
        const normal = createVector(
            nearestHit.x - nearestBall.body.position.x,
            nearestHit.y - nearestBall.body.position.y
        ).normalize();

        const dot = incidentVec.dot(normal);
        const reflect = p5.Vector.sub(incidentVec, p5.Vector.mult(normal, 2 * dot));

        const rx = nearestHit.x + reflect.x * 80;
        const ry = nearestHit.y + reflect.y * 80;

        // Draw the reflection line for the ball being hit
        stroke(255, 0, 0, 100);
        strokeWeight(2);
        line(nearestHit.x, nearestHit.y, rx, ry);

        // Predict the motion of the hit ball
        const impactVec = createVector(
            nearestBall.body.position.x - nearestHit.x,
            nearestBall.body.position.y - nearestHit.y
        ).normalize();
        const bx = nearestBall.body.position.x + impactVec.x * 60;
        const by = nearestBall.body.position.y + impactVec.y * 60;

        // Draw the predicted motion line
        stroke(0, 255, 0, 100);
        strokeWeight(2);
        line(nearestBall.body.position.x, nearestBall.body.position.y, bx, by);
    }
}

// Calculates intersection point between a line and a circle (used for ball collisions)
function lineCircleIntersection(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const fx = x1 - cx;
    const fy = y1 - cy;

    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;

    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return null;

    const t = (-b - Math.sqrt(discriminant)) / (2 * a);
    if (t >= 0 && t <= 1) {
        return { x: x1 + dx * t, y: y1 + dy * t };
    }
    return null;
}

// Calculates intersection point between two line segments (used for wall collisions)
function lineLineIntersection(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (denom === 0) return null;

    const px = ((x1 * y2 - y1 * x2)*(x3 - x4) - (x1 - x2)*(x3 * y4 - y3 * x4)) / denom;
    const py = ((x1 * y2 - y1 * x2)*(y3 - y4) - (y1 - y2)*(x3 * y4 - y3 * x4)) / denom;

    const within1 = Math.min(x1, x2) <= px && px <= Math.max(x1, x2) &&
                    Math.min(y1, y2) <= py && py <= Math.max(y1, y2);
    const within2 = Math.min(x3, x4) <= px && px <= Math.max(x3, x4) &&
                    Math.min(y3, y4) <= py && py <= Math.max(y3, y4);

    if (within1 && within2) return { x: px, y: py };
    return null;
}
