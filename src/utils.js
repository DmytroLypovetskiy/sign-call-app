export function drawHandKeypoints(ctx, keypoints) {
  if (!keypoints || keypoints.length === 0) return;

  // Рисуем точки
  for (let i = 0; i < keypoints.length; i++) {
    const { x, y } = keypoints[i];
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "red";
    ctx.fill();
  }

  // Соединяем линии между ключевыми точками (опционально)
  const fingers = {
    thumb: [0, 1, 2, 3, 4],
    indexFinger: [0, 5, 6, 7, 8],
    middleFinger: [0, 9, 10, 11, 12],
    ringFinger: [0, 13, 14, 15, 16],
    pinky: [0, 17, 18, 19, 20],
  };

  for (const finger in fingers) {
    const points = fingers[finger].map(i => keypoints[i]);
    for (let i = 0; i < points.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.strokeStyle = "red";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
