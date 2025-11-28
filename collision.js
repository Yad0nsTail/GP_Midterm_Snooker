let cueImpactPosition = null;

function registerCollisionHandler(engine) {
    Matter.Events.on(engine, 'collisionStart', function(event) {
        // Extract all collision pairs from the event
        const pairs = event.pairs;
        for (let pair of pairs) {
            // Check if either body in the collision is the cue ball
            const a = pair.bodyA;
            const b = pair.bodyB;
            const isCue = a.label === 'cueBall' || b.label === 'cueBall';

            if (!isCue) continue;

            const cueBody = (a.label === 'cueBall') ? a : b;
            const other = (a.label === 'cueBall') ? b : a;

            if (other.label === 'wall') {
                // Cue ball hit a wall – store the impact position
                console.log("Cue ball hit the cushion");
                cueImpactPosition = { x: cueBody.position.x, y: cueBody.position.y };
            } else if (other.label === 'ball') {
                // Cue ball hit another ball – record position and evaluate the shot
                const color = other.ballType || 'unknown';
                console.log(`Cue ball hit a ${color} ball`);
                cueImpactPosition = { x: cueBody.position.x, y: cueBody.position.y };
                evaluateHit(color);
                if (isFoul()) {
                    // If a foul is detected, logging will be managed externally
                    // Foul detected – logging will be handled in sketch.js
                }
            }
        }
    });
}