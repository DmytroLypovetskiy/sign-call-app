import {Finger, FingerCurl, GestureDescription, FingerDirection} from 'fingerpose';

// STOP — open palm, fingers straight
export const StopGesture = new GestureDescription("Stop");
for (let finger of [
  Finger.Thumb,
  Finger.Index,
  Finger.Middle,
  Finger.Ring,
  Finger.Pinky,
]) {
  StopGesture.addCurl(finger, FingerCurl.NoCurl, 1.0);
  StopGesture.addDirection(finger, FingerDirection.VerticalUp, 1.0);
}
