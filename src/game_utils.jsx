const STONE_COLORS = [
  "#8E8E8E",
  "#4CAF50",
  "#C97C3C",
  "#3F51B5",
  "#FFB74D",
  "#26A69A",
  "#E57373",
  "#BA68C8",
  "#90A4AE",
  "#FFD54F",
  "#8D6E63",
  "#64B5F6",
  "#AED581",
  "#FF8A65",
  "#F06292",
  "#7986CB",
  "#DCE775",
  "#4DB6AC",
  "#A1887F",
  "#FFCC80",
];

const getRandomColor = () => {
  const stoneIndex = Math.floor(Math.random() * STONE_COLORS.length) + 1;

  return STONE_COLORS[stoneIndex];
};

const hasTouched = (bullet, stone, canvas) => {
  const dx = bullet.x - stone.x;
  const dy = bullet.y - stone.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance < stone.radius;
};

const breakStone = (stone, stoneRef, setTimeLeft, canvas) => {
  stone.y = Math.random() * -20;
  stone.x = Math.random() * canvas.width;
  stone.color = getRandomColor();
  stone.radius = 40;
  stoneRef.current += 1;
  setTimeLeft((t) => t + 1);
};

export const detectCollison = (
  bullets,
  stones,
  canvas,
  stoneRef,
  setTimeLeft,
) => {
  stones.forEach((stone) => {
    bullets.current = bullets.current.filter((bullet) => {
      if (hasTouched(bullet, stone, canvas)) {
        stone.radius -= 20;
        return false;
      }
      return true;
    });
    if (stone.radius <= 10) breakStone(stone, stoneRef, setTimeLeft, canvas);
  });
};

export const setHeightWidth = (arg) => {
  arg.width = window.innerWidth;
  arg.height = window.innerHeight;
  return arg;
};

export const createStones = (length, canvas) =>
  Array.from({ length }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -20,
    speed: 2 + Math.random() * 3,
    active: true,
    radius: 40,
    color: getRandomColor(),
  }));

export const drawStones = (stones, ctx, maxHeight) => {
  stones.forEach((stone) => {
    ctx.beginPath();
    stone.y += stone.speed;
    if (stone.y > maxHeight) {
      stone.y = Math.random() * -20;
    }
    ctx.arc(stone.x, stone.y, stone.radius, 0, Math.PI * 2);
    ctx.fillStyle = stone.color;
    ctx.fill();
  });
};

export const getFingerPosition = (finger, canvas) => ({
  x: finger.x * canvas.width,
  y: finger.y * canvas.height,
});

export const drawLauncher = (finger, ctx, canvas) => {
  const { x, y } = getFingerPosition(finger, canvas);
  ctx.beginPath();
  ctx.fillStyle = "black";
  ctx.font = "2.5em serif";
  ctx.fillText("▲", x, 800);
};

export const drawBase = (ctx, width, height) => {
  ctx.beginPath();
  ctx.moveTo(0, height - 200);
  ctx.lineTo(width, height - 200);
  ctx.stroke();
};

export const showTimer = (ctx, endTime) => {
  const timeToShow = endTime.current;

  if (timeToShow > 3) return;

  ctx.rect(50, 50, 200, 50);
  ctx.font = "2.5em serif";
  ctx.fillText(timeToShow, 70, 70);
};

export const createBullet = (x, bulletsRef) => {
  const bullet = { x: x + 5, y: 810, speed: 15 };

  bulletsRef.current.push(bullet);
};

export const updateBulletPosition = (bulletsRef) => {
  const updatedBullets = bulletsRef.current
    .map((bullet) => {
      const updatedBullet = { ...bullet, y: bullet.y - bullet.speed };

      return bullet.y <= 0 ? null : updatedBullet;
    })
    .filter(Boolean);

  bulletsRef.current = updatedBullets;
};

export const drawBullets = (ctx, bulletsRef) => {
  bulletsRef.current.forEach((b) => {
    ctx.beginPath();
    ctx.font = "1.5em serif";
    ctx.fillText("⦿", b.x, b.y);
  });
};
