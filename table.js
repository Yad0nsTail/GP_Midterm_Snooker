let tableWalls = [];
let tableWidth, tableHeight;
let pocketDiameter;
let pockets = [];
const wallThickness = 30;

function initTable(w, h) {
    // Initialize table dimensions
    tableWidth = w;
    tableHeight = h;
    const ballDiameter = tableWidth / 36;
    pocketDiameter = ballDiameter * 1.5;
    // Define pocket positions (6 standard snooker pockets)
    pockets = [
        {x: wallThickness, y: wallThickness},
        {x: tableWidth / 2, y: wallThickness},
        {x: tableWidth - wallThickness, y: wallThickness},
        {x: wallThickness, y: tableHeight - wallThickness},
        {x: tableWidth / 2, y: tableHeight - wallThickness},
        {x: tableWidth - wallThickness, y: tableHeight - wallThickness},
    ];

    // Create static wall for each side with collision label 'wall'
    const wallTop = Bodies.rectangle(tableWidth / 2, wallThickness / 2, tableWidth - 2 * wallThickness, wallThickness, { isStatic: true });
    wallTop.label = 'wall';
    const wallBottom = Bodies.rectangle(tableWidth / 2, tableHeight - wallThickness / 2, tableWidth - 2 * wallThickness, wallThickness, { isStatic: true });
    wallBottom.label = 'wall';
    const wallLeft = Bodies.rectangle(wallThickness / 2, tableHeight / 2, wallThickness, tableHeight - 2 * wallThickness, { isStatic: true });
    wallLeft.label = 'wall';
    const wallRight = Bodies.rectangle(tableWidth - wallThickness / 2, tableHeight / 2, wallThickness, tableHeight - 2 * wallThickness, { isStatic: true });
    wallRight.label = 'wall';
    tableWalls = [wallTop, wallBottom, wallLeft, wallRight];
    World.add(world, tableWalls);
}

function drawTable() {
    // Draw outer cushion (brown wall area)
    noStroke();
    fill(139, 69, 19);
    rect(0, 0, tableWidth, tableHeight, 20);

    // Draw main green table surface inside the cushion
    noStroke();
    fill(34, 139, 34);
    rect(wallThickness, wallThickness, tableWidth - 2 * wallThickness, tableHeight - 2 * wallThickness, 15);

    // Draw black circular pockets
    fill(0);
    for (let p of pockets) {
        ellipse(p.x, p.y, pocketDiameter);
    }

    // Draw vertical white center line at 1/4 table width
    stroke(255);
    strokeWeight(2);
    line(tableWidth / 4, wallThickness, tableWidth / 4, tableHeight - wallThickness);

    // Draw "D" zone as a semicircle on the left side of the table
    noFill();
    const dRadius = tableWidth / 8;
    arc(tableWidth / 4, tableHeight / 2, dRadius * 2, dRadius * 2, HALF_PI, -HALF_PI, OPEN);
}