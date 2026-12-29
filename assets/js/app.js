const canvas = document.querySelector("#traffic-chart");
const fpsOutput = document.querySelector("#fps-debug");

if (canvas instanceof HTMLCanvasElement && fpsOutput instanceof HTMLOutputElement) {
  const context = canvas.getContext("2d");

  if (context) {
    let cssWidth = 0;
    let cssHeight = 0;
    let previousTime = performance.now();
    let elapsedTime = 0;
    let fpsFrames = 0;
    let fpsElapsed = 0;

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      cssWidth = Math.max(1, bounds.width);
      cssHeight = Math.max(1, bounds.height);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawRoad = () => {
      context.clearRect(0, 0, cssWidth, cssHeight);

      context.fillStyle = "#4c9a50";
      context.fillRect(0, 0, cssWidth, cssHeight);

      context.fillStyle = "rgba(255, 255, 255, 0.035)";
      const grassStripeWidth = 28;
      for (let x = -grassStripeWidth; x < cssWidth; x += grassStripeWidth * 2) {
        context.fillRect(x, 0, grassStripeWidth, cssHeight);
      }

      const roadWidth = Math.min(cssWidth * 0.62, 520);
      const roadLeft = (cssWidth - roadWidth) / 2;
      const roadRight = roadLeft + roadWidth;
      const shoulderWidth = Math.max(8, Math.min(14, roadWidth * 0.025));

      context.fillStyle = "#bfc1bd";
      context.fillRect(
        roadLeft - shoulderWidth,
        0,
        roadWidth + shoulderWidth * 2,
        cssHeight,
      );

      context.fillStyle = "#45494d";
      context.fillRect(roadLeft, 0, roadWidth, cssHeight);

      context.fillStyle = "rgba(255, 255, 255, 0.025)";
      for (let y = 0; y < cssHeight; y += 36) {
        context.fillRect(roadLeft, y, roadWidth, 1);
      }

      context.strokeStyle = "#f8f4d7";
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(roadLeft + shoulderWidth, 0);
      context.lineTo(roadLeft + shoulderWidth, cssHeight);
      context.moveTo(roadRight - shoulderWidth, 0);
      context.lineTo(roadRight - shoulderWidth, cssHeight);
      context.stroke();

      const laneCount = 4;
      const laneWidth = roadWidth / laneCount;
      context.strokeStyle = "#f3f0dc";
      context.lineWidth = 3;
      context.setLineDash([26, 22]);
      context.lineDashOffset = elapsedTime * 90;

      for (let lane = 1; lane < laneCount; lane += 1) {
        const x = roadLeft + laneWidth * lane;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, cssHeight);
        context.stroke();
      }

      context.setLineDash([]);
      context.lineDashOffset = 0;
    };

    const loop = (currentTime) => {
      const deltaTime = Math.min((currentTime - previousTime) / 1000, 0.1);
      previousTime = currentTime;
      elapsedTime += deltaTime;
      fpsElapsed += deltaTime;
      fpsFrames += 1;

      if (fpsElapsed >= 0.5) {
        const fps = Math.round(fpsFrames / fpsElapsed);
        fpsOutput.value = `FPS: ${fps}`;
        fpsOutput.textContent = `FPS: ${fps}`;
        fpsFrames = 0;
        fpsElapsed = 0;
      }

      drawRoad();
      requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    resizeCanvas();
    requestAnimationFrame(loop);
  }
}
