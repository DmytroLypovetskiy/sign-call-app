import React, { useRef, useEffect } from "react";
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";
import * as tf from "@tensorflow/tfjs";
import { drawHandKeypoints } from "../utils";

const HandSignDetector = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);

  // Настройка видео
  const setupCamera = async () => {
    const video = videoRef.current;
    if (!video) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false,
    });

    video.srcObject = stream;

    // Ждём, пока видео загрузит метаданные
    return new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play().then(() => resolve(video)).catch(err => console.error(err));
      };
    });
  };

  // Инициализация модели
  const setupDetector = async () => {
    const model = handPoseDetection.SupportedModels.MediaPipeHands;
    const detector = await handPoseDetection.createDetector(model, {
      runtime: "tfjs",
      maxHands: 2,
    });
    detectorRef.current = detector;
  };

  // Основной цикл распознавания
  const detectHands = async () => {
    if (!detectorRef.current || !videoRef.current) return;

    const predictions = await detectorRef.current.estimateHands(videoRef.current);
    const ctx = canvasRef.current.getContext("2d");

    // Очистка canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Рисуем ключевые точки
    predictions.forEach(hand => drawHandKeypoints(ctx, hand.keypoints));

    requestAnimationFrame(detectHands);
  };

  useEffect(() => {
    const run = async () => {
      await tf.ready();
      await setupCamera();
      await setupDetector();
      detectHands();
    };
    run();
  }, []);

  return (
    <div style={{ position: "relative", width: "640px", height: "480px" }}>
      <video
        ref={videoRef}
        style={{ position: "absolute", top: 0, left: 0, width: "640px", height: "480px" }}
      />
      <canvas
        ref={canvasRef}
        width="640"
        height="480"
        style={{ position: "absolute", top: 0, left: 0 }}
      />
    </div>
  );
};

export default HandSignDetector;
