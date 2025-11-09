import React, { useRef, useEffect, useState } from "react";
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";
import * as tf from "@tensorflow/tfjs"; // browser build
import "@tensorflow/tfjs-backend-webgl";
import * as fp from "fingerpose";
import { drawHandKeypoints } from "../utils/drawHandKeypoints";
import { GESTURES_AND_SIGNS } from "../utils/gesturesAndSigns";

const SEQ_LENGTH = 30;

export default function HandTracking() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [gesture, setGesture] = useState(null);

  const sequenceRef = useRef([]);
  const gestureModelRef = useRef(null);
  const gestureLabelsRef = useRef([]);

  const setupCamera = async () => {
    const video = videoRef.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 }
    });
    video.srcObject = stream;
    return new Promise(resolve => {
      video.onloadedmetadata = () => { video.play().catch(console.error); resolve(video); };
    });
  };

  useEffect(() => {
    let detector;
    let raf;

    const run = async () => {
      await tf.ready();
      await tf.setBackend("webgl");

      detector = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        { runtime: "tfjs", modelType: "lite", maxHands: 1 }
      );

      // try to load model + labels from public/model
      try {
        gestureModelRef.current = await tf.loadLayersModel("/model/model.json");
        const labels = await fetch("/model/labels.json").then(r => r.json());
        gestureLabelsRef.current = Array.isArray(labels) && labels.length ? labels : GESTURES_AND_SIGNS.map(g => g.name);
        console.log("Loaded gesture model and labels", gestureLabelsRef.current);
      } catch (err) {
        console.warn("No dynamic gesture model found at /model/model.json — falling back to fingerpose only", err);
        gestureModelRef.current = null;
        gestureLabelsRef.current = GESTURES_AND_SIGNS.map(g => g.name);
      }

      await setupCamera();

      const detect = async () => {
        if (!videoRef.current || !canvasRef.current) return;
        const hands = await detector.estimateHands(videoRef.current);
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0,0,canvasRef.current.width, canvasRef.current.height);

        let gestureName = null;

        if (hands.length > 0) {
          const keypoints = hands[0].keypoints;
          // static gestures via fingerpose
          const GE = new fp.GestureEstimator(GESTURES_AND_SIGNS);
          const est = GE.estimate(keypoints.map(k => [k.x, k.y, k.z || 0]), 7);
          if (est.gestures && est.gestures.length) {
            const max = est.gestures.reduce((p,c) => p.score > c.score ? p : c);
            gestureName = max.name;
          }

          // push frame to sequenceRef
          const flat = keypoints.flatMap(k => [k.x, k.y, k.z || 0]);
          sequenceRef.current.push(flat);
          if (sequenceRef.current.length > SEQ_LENGTH) sequenceRef.current.shift();

          // predict with dynamic model if present
          if (sequenceRef.current.length === SEQ_LENGTH && gestureModelRef.current && gestureLabelsRef.current.length > 0) {
            const input = tf.tensor([sequenceRef.current]);
            const pred = gestureModelRef.current.predict(input);
            const idx = pred.argMax(-1).dataSync()[0];
            const dyn = gestureLabelsRef.current[idx];
            // prefer dynamic if model confident — simple logic: use dyn
            gestureName = dyn || gestureName;
            input.dispose();
            pred.dispose();
          }

          drawHandKeypoints(keypoints, ctx, gestureName);
        } else {
          sequenceRef.current = [];
        }

        setGesture(gestureName);
        raf = requestAnimationFrame(detect);
      };

      detect();
    };

    run();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (detector) detector.dispose();
    };
  }, []);

  return (
    <div style={{ position: "relative", width: 640, height: 480, margin: "0 auto" }}>
      <video ref={videoRef} width={640} height={480} style={{ position: "absolute", top:0,left:0 }} />
      <canvas ref={canvasRef} width={640} height={480} style={{ position: "absolute", top:0,left:0, pointerEvents:"none" }} />
      <p style={{ position: "absolute", bottom: -80, left: 0, fontSize: 16, fontWeight: "bold", color: "blue" }}>
        {gesture ? `👋 Gesture: ${gesture}` : "No gesture detected"}
      </p>
    </div>
  );
}
