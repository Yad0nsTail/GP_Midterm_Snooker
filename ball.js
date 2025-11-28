let balls = [];

// Ball class represents a single snooker ball with physical properties and rendering logic
class Ball {
    constructor(x, y, r, type = 'red') {
        // Ball radius
        this.r = r;
        // Type of ball (e.g., 'red', 'yellow', 'white')
        this.type = type;
        // Get corresponding color based on type
        this.color = this.getColorByType(type);
        const options = {
        restitution: 0.6,
        friction: 0.03,
        frictionAir: 0.015,
        };
        // Create the physical circular body for the ball
        this.body = Matter.Bodies.circle(x, y, r, options);
        // Assign label for collision detection
        this.body.label = (type === 'white') ? 'cueBall' : 'ball';
        this.body.ballType = type;
        Matter.World.add(world, this.body);
    }

    getColorByType(type) {
        const colorMap = {
            red: color(200, 0, 0),
            yellow: color(255, 255, 0),
            green: color(50, 205, 50),
            brown: color(139, 69, 19),
            blue: color(0, 0, 255),
            pink: color(255, 105, 180),
            black: color(0),
            white: color(255),
        };
        return colorMap[type] || color(200);
    }

    // Draw the ball on the canvas
    show() {
        // Get current position of the ball from physics engine
        const pos = this.body.position;
        fill(this.color);
        noStroke();
        ellipse(pos.x, pos.y, this.r * 2);
    }
}