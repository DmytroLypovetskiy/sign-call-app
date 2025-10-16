import {Finger, FingerCurl, GestureDescription} from 'fingerpose';


// Thumbs Up — thumb raised, the rest are bent
export const ThumbsUpGesture = new GestureDescription("thumbs_up");
ThumbsUpGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
for (let finger of [Finger.Index, Finger.Middle, Finger.Ring, Finger.Pinky]) {
  ThumbsUpGesture.addCurl(finger, FingerCurl.FullCurl, 1.0);
}
