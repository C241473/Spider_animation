const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let w = 0;
let h = 0;
let pointer = { x: innerWidth / 2, y: innerHeight / 2 };
const { sin, cos, PI, hypot, min, max } = Math;



function spawn({ hue, scale, phase }) {

    const pts = many(333, () => {
        return {
            x: rnd(innerWidth),
            y: rnd(innerHeight),
            len: 0,
            r: 0
        };
    });

    const pts2 = many(9, (i) => {
        return {
            x: cos((i / 9) * PI * 2),
            y: sin((i / 9) * PI * 2)
        };
    });

    const seed = rnd(100) + phase;
    let tx = pointer.x;
    let ty = pointer.y;
    let x = rnd(innerWidth);
    let y = rnd(innerHeight);
    const kx = rnd(0.25, 0.5);
    const ky = rnd(0.25, 0.5);
    const walkRadius = pt(rnd(40, 55) * scale, rnd(40, 55) * scale);
    const radius = innerWidth / rnd(100, 150) * scale;

    function paintPt(pt) {
        pts2.forEach((pt2) => {
            if (!pt.len)
                return
            drawLine(
                lerp(x + pt2.x * radius, pt.x, pt.len * pt.len),
                lerp(y + pt2.y * radius, pt.y, pt.len * pt.len),
                x + pt2.x * radius,
                y + pt2.y * radius,
                hue
            );
        });
        drawCircle(pt.x, pt.y, pt.r, hue);
    }

    return {
        follow(x, y) {
            tx = x;
            ty = y;
        },

        tick(t) {

            const selfMoveX = cos(t * kx + seed) * walkRadius.x
            const selfMoveY = sin(t * ky + seed) * walkRadius.y
            let fx = tx + selfMoveX;
            let fy = ty + selfMoveY;

            x += (fx - x) / 10;
            y += (fy - y) / 10;

            let i = 0
            pts.forEach((pt) => {
                const dx = pt.x - x,
                    dy = pt.y - y;
                const len = hypot(dx, dy);
                let r = min(2.4, innerWidth / max(len, 1) / 5) * scale;
                pt.t = 0;
                const increasing = len < innerWidth / 10
                    && (i++) < 8;
                let dir = increasing ? 0.1 : -0.1;
                if (increasing) {
                    r *= 1.5;
                }
                pt.r = r;
                pt.len = max(0, min(pt.len + dir, 1));
                paintPt(pt);
            });



        }
    }
}

const spiders = [
    spawn({ hue: 185, scale: 1, phase: 0 }),
    spawn({ hue: 330, scale: 0.78, phase: 2.5 })
];

addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    spiders.forEach(spider => {
        spider.follow(e.clientX, e.clientY)
    })
});

requestAnimationFrame(function anim(t) {
    if (w !== innerWidth) {
        w = canvas.width = innerWidth;
        ctx.fillStyle = "#050812";
        ctx.fillRect(0, 0, w, innerHeight);
    }
    if (h !== innerHeight) {
        h = canvas.height = innerHeight;
        ctx.fillStyle = "#050812";
        ctx.fillRect(0, 0, innerWidth, h);
    }
    ctx.fillStyle = "rgba(5, 8, 18, 0.22)";
    ctx.fillRect(0, 0, w, h);
    t /= 1000
    spiders.forEach(spider => spider.tick(t))
    requestAnimationFrame(anim);
});

function recalc(X, Y) {
    tx = X;
    ty = Y;
}

function rnd(x = 1, dx = 0) {
    return Math.random() * x + dx;
}

function drawCircle(x, y, r, hue) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r, 0, 0, PI * 2);
    ctx.fillStyle = hue ? `hsla(${hue}, 100%, 72%, 0.8)` : "#fff";
    ctx.fill();
}

function drawLine(x0, y0, x1, y1, hue) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);

    many(100, (i) => {
        i = (i + 1) / 100;
        let x = lerp(x0, x1, i);
        let y = lerp(y0, y1, i);
        let k = noise(x / 5 + x0, y / 5 + y0) * 2;
        ctx.lineTo(x + k, y + k);
    });

    ctx.strokeStyle = `hsla(${hue}, 100%, 70%, 0.48)`;
    ctx.shadowColor = `hsl(${hue}, 100%, 65%)`;
    ctx.shadowBlur = 7;
    ctx.stroke();
    ctx.shadowBlur = 0;
}

function many(n, f) {
    return [...Array(n)].map((_, i) => f(i));
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function noise(x, y, t = 101) {
    let w0 = sin(0.3 * x + 1.4 * t + 2.0 +
        2.5 * sin(0.4 * y + -1.3 * t + 1.0));
    let w1 = sin(0.2 * y + 1.5 * t + 2.8 +
        2.3 * sin(0.5 * x + -1.2 * t + 0.5));
    return w0 + w1;
}

function pt(x, y) {
    return { x, y }
}