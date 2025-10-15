import * as fp from "fingerpose";
//import { VictoryGesture, ThumbsUpGesture } from "@tensorflow-models/hand-pose-detection";
//import { ThumbsUpGesture, VictoryGesture } from "fingerpose";

// Victory — два поднятых пальца (указательный + средний), остальные согнуты
const VictoryGesture = new fp.GestureDescription("victory");
VictoryGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 1.0);
VictoryGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 1.0);
for (let finger of [fp.Finger.Thumb, fp.Finger.Ring, fp.Finger.Pinky]) {
  VictoryGesture.addCurl(finger, fp.FingerCurl.FullCurl, 1.0);
}

// Thumbs Up — большой палец вверх, остальные согнуты
const ThumbsUpGesture = new fp.GestureDescription("thumbs_up");
ThumbsUpGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 1.0);
for (let finger of [fp.Finger.Index, fp.Finger.Middle, fp.Finger.Ring, fp.Finger.Pinky]) {
  ThumbsUpGesture.addCurl(finger, fp.FingerCurl.FullCurl, 1.0);
}

// STOP — ладонь открыта, пальцы прямые
const StopGesture = new fp.GestureDescription("Stop");
for (let finger of [
  fp.Finger.Thumb,
  fp.Finger.Index,
  fp.Finger.Middle,
  fp.Finger.Ring,
  fp.Finger.Pinky,
]) {
  StopGesture.addCurl(finger, fp.FingerCurl.NoCurl, 1.0);
  StopGesture.addDirection(finger, fp.FingerDirection.VerticalUp, 1.0);
}

// POINT — только указательный палец прямой
const PointGesture = new fp.GestureDescription("Point");
PointGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 1.0);
for (let finger of [
  fp.Finger.Thumb,
  fp.Finger.Middle,
  fp.Finger.Ring,
  fp.Finger.Pinky
]) {
  PointGesture.addCurl(finger, fp.FingerCurl.FullCurl, 1.0);
}

// Базовые команды
export const GESTURES = [
  //fp.Gestures.VictoryGesture,
  //fp.Gestures.ThumbsUpGesture,
  VictoryGesture,
  ThumbsUpGesture,
  StopGesture,
  PointGesture,
  // пример: новые буквы можно добавлять вручную
  // new fp.GestureDescription("A"), new fp.GestureDescription("B"), ...
];
