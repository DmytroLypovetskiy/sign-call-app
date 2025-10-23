import React, { useRef, useEffect, useState } from "react";
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";
import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-webgl";
import * as fp from "fingerpose";
import { drawHandKeypoints } from "../utils/drawHandKeypoints";
import { GESTURES_AND_SIGNS } from "../utils/gesturesAndSigns";

export default function HandTracking() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [gesture, setGesture] = useState(null);

  const setupCamera = async () => {
    const video = videoRef.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
    });
    video.srcObject = stream;

    return new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play().catch(console.error);
        resolve(video);
      };
    });
  };

  useEffect(() => {
    let detector;
    let animationFrame;

    const runHandDetection = async () => {
      await tf.ready();
      await tf.setBackend("webgl");

      detector = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        { runtime: "tfjs", modelType: "lite", maxHands: 1 }
      );

      await setupCamera();

      const detectHands = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const hands = await detector.estimateHands(videoRef.current);
        const ctx = canvasRef.current.getContext("2d");

        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        if (hands.length > 0) {
          const keypoints = hands[0].keypoints;

          // Распознаем жест
          console.log(GESTURES_AND_SIGNS)
          const GE = new fp.GestureEstimator(GESTURES_AND_SIGNS);

          const est = GE.estimate(
            keypoints.map(k => [k.x, k.y, k.z || 0]),
            7
          );

          let gestureName = null;
          if (est.gestures && est.gestures.length > 0) {
            const max = est.gestures.reduce((prev, curr) => 
              prev.score > curr.score ? prev : curr
            );
            gestureName = max.name;
          }

          setGesture(gestureName);

          drawHandKeypoints(keypoints, ctx, gestureName);
        } else {
          setGesture(null);
        }

        animationFrame = requestAnimationFrame(detectHands);
      };

      detectHands();
    };

    runHandDetection();

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (detector) detector.dispose();
    };
  }, []);

  return (
    <div style={{ position: "relative", width: 640, height: 480, margin: "0 auto" }}>
      <video
        ref={videoRef}
        width={640}
        height={480}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <p style={{ position: "absolute", bottom: -80, left: 0, fontSize: 16, fontWeight: "bold", color: "blue" }}>
        {gesture ? `👋 Gesture: ${gesture}` : "No gesture detected"}
      </p>
    </div>
  );
}
