import React, { useRef, useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";
import * as fp from "fingerpose";
import { GESTURES_AND_SIGNS } from "../utils/gesturesAndSigns";

export default function HandTrackingLite() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("Loading...");
  const [sentence, setSentence] = useState("");
  const [gesture, setGesture] = useState(null);

  const gestureHistory = useRef([]);
  const gestureLock = useRef(false);
  const lastMotionTime = useRef(Date.now());

  const GESTURE_COOLDOWN = 1000;
  const SENTENCE_TIMEOUT = 2000;

  // ----- CAMERA -----
  const setupCamera = async () => {
    const video = videoRef.current;
    if (!video) throw new Error("Video element not ready yet");
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
    });
    video.srcObject = stream;
    await new Promise((res) => (video.onloadedmetadata = res));
    await video.play();
    return video;
  };

  // ----- DRAW HAND -----
  const drawHand = (keypoints, ctx, color = "lime") => {
    if (!ctx || !keypoints) return;

    // точки
    keypoints.forEach(({ x, y }) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // линии
    const fingers = {
      thumb: [0, 1, 2, 3, 4],
      index: [0, 5, 6, 7, 8],
      middle: [0, 9, 10, 11, 12],
      ring: [0, 13, 14, 15, 16],
      pinky: [0, 17, 18, 19, 20],
    };

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    Object.values(fingers).forEach((pts) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = keypoints[pts[i]];
        const b = keypoints[pts[i + 1]];
        if (a && b) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();
    });
  };

  useEffect(() => {
    let detector;
    let animationFrame;
    let ctx;

    const run = async () => {
      // ждем DOM и tfjs
      await tf.ready();
      await tf.setBackend("webgl");
      console.log("✅ Backend:", tf.getBackend(), "TFJS:", tf.version.tfjs);

      detector = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        { runtime: "tfjs", modelType: "lite", maxHands: 1 }
      );

      await setupCamera();

      // подождем, пока canvas появится
      while (!canvasRef.current) {
        await new Promise((r) => setTimeout(r, 50));
      }
      ctx = canvasRef.current.getContext("2d");
      if (!ctx) throw new Error("Canvas context not available");

      setStatus("Model ready 👌");

      const detect = async () => {
        if (!videoRef.current || !canvasRef.current || !ctx) {
          animationFrame = requestAnimationFrame(detect);
          return;
        }

        const hands = await detector.estimateHands(videoRef.current);
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        const now = Date.now();

        if (hands.length === 0) {
          if (
            now - lastMotionTime.current > SENTENCE_TIMEOUT &&
            gestureHistory.current.length > 0
          ) {
            setSentence(gestureHistory.current.join(" ") + ".");
            gestureHistory.current = [];
          }
          animationFrame = requestAnimationFrame(detect);
          return;
        }

        const keypoints = hands[0].keypoints;
        drawHand(keypoints, ctx);

        // check motion
        const avgX =
          keypoints.reduce((sum, k) => sum + k.x, 0) / keypoints.length;
        const avgY =
          keypoints.reduce((sum, k) => sum + k.y, 0) / keypoints.length;

        if (!lastMotionTime.currentPos) {
          lastMotionTime.currentPos = { x: avgX, y: avgY };
          lastMotionTime.lastGestureTime = Date.now();
        }

        const dx = Math.abs(avgX - lastMotionTime.currentPos.x);
        const dy = Math.abs(avgY - lastMotionTime.currentPos.y);
        const motion = Math.sqrt(dx * dx + dy * dy);

        // Update last gesture time if motion detected
        if (motion > 5) {
          lastMotionTime.lastGestureTime = Date.now();
        }

        const currentTime = Date.now();

        // Finalize sentence if still for a while
        if (
          motion < 5 &&
          currentTime - lastMotionTime.lastGestureTime > SENTENCE_TIMEOUT &&
          gestureHistory.current.length > 0
        ) {
          setSentence(gestureHistory.current.join(" ") + ".");
          gestureHistory.current = [];
          console.log("🧘 Sentence finalized due to stillness");
        }

        // Update last position
        lastMotionTime.currentPos = { x: avgX, y: avgY };

        // fingerpose
        const GE = new fp.GestureEstimator(GESTURES_AND_SIGNS);
        const est = GE.estimate(
          keypoints.map((k) => [k.x, k.y, k.z || 0]),
          8
        );

        let gestureName = null;
        if (est.gestures && est.gestures.length > 0) {
          const max = est.gestures.reduce((p, c) =>
            p.score > c.score ? p : c
          );
          gestureName = max.name;
        }

        // Add to sentence only new gestures
        if (
          gestureName &&
          !gestureLock.current &&
          gestureName !==
            gestureHistory.current[gestureHistory.current.length - 1]
        ) {
          gestureHistory.current.push(gestureName);
          setSentence(gestureHistory.current.join(" "));
          gestureLock.current = true;
          setTimeout(() => (gestureLock.current = false), GESTURE_COOLDOWN);
        }

        setGesture(gestureName);
        setStatus(gestureName ? `Gesture: ${gestureName}` : "No gesture");
        lastMotionTime.current = now;

        animationFrame = requestAnimationFrame(detect);
      };

      detect();
    };

    run().catch((err) => {
      console.error("❌ Init error:", err);
      setStatus("Initialization error: " + err.message);
    });

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (detector) detector.dispose();
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: 640,
        height: 480,
        margin: "0 auto",
      }}
    >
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
      <div
        style={{
          position: "absolute",
          bottom: -80,
          left: 0,
          fontSize: 16,
          fontWeight: "bold",
          color: "cyan",
        }}
      >
        {status}
        <br />
        🧠 {sentence || "(start signing...)"}
      </div>
    </div>
  );
}
