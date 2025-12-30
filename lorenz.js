/**
 * Edward Lorenz developed the Lorenz system as a simplified mathematical model to understand 
 * atmospheric convection. The model describes how the three factors, the intensity of the convection (x),
 * the temperature difference between the rising and falling air currents (y), and the distortion of the 
 * vertical temperature profile from a linear (z) changes over time.
 */

const rho = 28;
const sigma = 10;
const beta = 8/3;
const FPS = 60;
const start = Date.now();
const dz = 130;
const dt = 0.01;
const u = { ux: 0.25, uy: 0.5, uz: 0.5 };

const canvas = window.document.getElementsByTagName("canvas")[0];
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const ctx = canvas.getContext("2d");

function screen(p) {
    // Transform from -1->1 to HTML canvas coordinates
    // Need to scale the numbers as width is different than height
    if (!p) {
        return null;
    }
    const scale = Math.min(canvas.width, canvas.height) * 2;
    return {
        x: (scale * (p.x + 1) / 2  + (canvas.width - scale) / 2),
        y: (scale * (1 - (p.y + 1) / 2) + (canvas.height - scale) / 2)
    }
}

function project(p) {
    if (!p) {
        return null;
    }
    return {
        x: p.x / p.z,
        y: p.y / p.z
    }
}

function translate_z(v, dz) {
    // if (v.z < 0) {
    //     return null;
    // }
    return { x: v.x, y: v.y, z: v.z + dz }
}

function rotate_xz({ x, y, z }, angle) {
    // Rotate through y axis, use rotation vector formula
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: cos * x - sin * z,
        y: y,
        z: sin * x + cos * z,
    }
}

function rotate_xy({ x, y, z }, angle) {
    // Rotate through z axis, use rotation vector formula
    console.log(x, y, z, angle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: cos * x - sin * y,
        y: sin * x + cos * y,
        z: z,
    }
}

function rotate_axis(v, axis, angle) {
    /**
     * RODRIGUES FORMULA, I AM NOT THAT GUY
     * v_rot = v·cosθ + (u × v)·sinθ + u·(u·v)·(1 − cosθ)
     */
    let { x, y, z } = v;
    let { ux, uy, uz } = axis;

    // normalize axis
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    return {
        x:
            x * c +
            (uy * z - uz * y) * s +
            ux * (ux * x + uy * y + uz * z) * (1 - c),

        y:
            y * c +
            (uz * x - ux * z) * s +
            uy * (ux * x + uy * y + uz * z) * (1 - c),

        z:
            z * c +
            (ux * y - uy * x) * s +
            uz * (ux * x + uy * y + uz * z) * (1 - c),
    };
}

function system({x, y, z}, t) {
    const dx = sigma * (y - x);
    const dy = x * (rho - z) - y;
    const dz = x * y - beta * z;
    x += dx * t;
    y += dy * t;
    z += dz * t;
    return {x: x, y: y, z: z};
}

function drawPoint(point, color="white", size=2) {
    if (!point) {
        return;
    }
    if (point.x > window.innerWidth | point.x < 0) {
        prompt("");
    }
    if (point.y > window.innerHeight | point.y < 0) {
        prompt("");
    }
    console.log(point.x, point.y);
    ctx.fillStyle = color;
    ctx.fillRect(point.x, point.y, size, size);
}

const timerDiv = window.document.getElementsByTagName("div")[0];
timerDiv.textContent = start;
function updateTimer(currentTime) {
    timerDiv.textContent = currentTime;
}

function clear() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
}

let angle = 0;
let first_point = {x: 0.1000, y: 0.1, z: 0.2}
let second_point = {x: 0.5, y: 0.5, z: -0.5}
let first_points = [];
let second_points = [];
function calculate_attractor(point, points) {
    for (let i = 0; i < 10000; i++) {
        point = system(point, dt);
        points.push(point);    
    }
}

function paint_structure(index) {
    if (index != first_points.length) {
        for (let i = 0; i < 1; i++) {
            const first_point = screen(project(translate_z(rotate_axis(first_points[index+i], u, angle), dz)));
            first_point.x -= 400;
            first_point.y += 50;
            drawPoint(first_point, "pink");
            const second_point = screen(project(translate_z(rotate_axis(second_points[index+i], u, angle), dz)));
            second_point.x += 250;
            second_point.y += 50;
            drawPoint(second_point, "purple");
        }
        // O ms is still making a delay
        setTimeout(() => paint_structure(index+1), 10);
        // paint_structure(index+1);
    }
}

function paint_and_rotate() {
    angle += 1.1 * Math.PI * dt;
    clear();
    paint_structure(0);
    const moment = Date.now();
    const currentTime = moment - start;
    updateTimer(currentTime/1000);
    setTimeout(paint_and_rotate, 1000/FPS);
}

calculate_attractor(first_point, first_points);
calculate_attractor(second_point, second_points);
paint_and_rotate();