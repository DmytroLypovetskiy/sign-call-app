import {Finger, FingerCurl, GestureDescription} from 'fingerpose';

// POINT — only the index finger is straight
export const PointGesture = new GestureDescription("Point");
PointGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
for (let finger of [
  Finger.Thumb,
  Finger.Middle,
  Finger.Ring,
  Finger.Pinky
]) {
  PointGesture.addCurl(finger, FingerCurl.FullCurl, 1.0);
}
