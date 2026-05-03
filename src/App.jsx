import { useEffect, useRef, useState } from "react";

import {
  createBullet,
  createStones,
  detectCollison,
  drawBase,
  drawBullets,
  drawLauncher,
  drawStones,
  getFingerPosition,
  showTimer,
  updateBulletPosition,
} from "./game_utils";

import useCountDown from "./hooks/useCountDown";
import "./App.css";

const App = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const stoneRef = useRef(0);
  const timeRef = useRef(30);
  const cameraRef = useRef(null);
  const lastShootTime = useRef(0);
  const bulletsRef = useRef([]);
  const DELAY = 0;

  const [isRunning, setIsRunning] = useState(true);
  const [timeLeft, setTimeLeft] = useCountDown(timeRef, 1000);

  useEffect(() => {
    timeRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    if (!isRunning) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stones = createStones(10, canvas);

    const hands = new Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((result) => {
      if (timeRef.current <= 0) {
        setIsRunning(false);
        cameraRef.current?.stop?.();
        return;
      }

      if (!result?.image) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBase(ctx, window.innerWidth, window.innerHeight);

      updateBulletPosition(bulletsRef);

      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      // ctx.drawImage(result.image, 0, 0, canvas.width, canvas.height);

      drawBullets(ctx, bulletsRef);
      drawStones(stones, ctx, canvas.height);

      const landmarks = result.multiHandLandmarks;

      landmarks?.forEach((hand) => {
        const finger = hand[8];
        drawLauncher(finger, ctx, canvas);
        detectCollison(bulletsRef, stones, canvas, stoneRef, setTimeLeft);

        if (Date.now() - lastShootTime.current > 200) {
          const { x, y } = getFingerPosition(finger, canvas);
          createBullet(x, bulletsRef);
          lastShootTime.current = Date.now();
        }
      });

      ctx.restore();

      showTimer(ctx, timeRef);
    });

    cameraRef.current = new Camera(video, {
      onFrame: async () => {
        await hands.send({ image: video });
      },
      width: window.innerWidth,
      height: window.innerHeight,
    });

    cameraRef.current.start();

    return () => cameraRef.current?.stop?.();
  }, [isRunning]);

  if (!isRunning) {
    return (
      <div className="game-over">
        <h1>You broke {stoneRef.current} stones</h1>
      </div>
    );
  }

  return (
    <>
      <video ref={videoRef} autoPlay playsInline style={{ display: "none" }} />
      <canvas ref={canvasRef} />
    </>
  );
};

export default App;
