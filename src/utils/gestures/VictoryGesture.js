import {Finger, FingerCurl, GestureDescription} from 'fingerpose';


// Victory — two raised fingers (index and middle), the rest are bent
export const VictoryGesture = new GestureDescription('victory');

VictoryGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
VictoryGesture.addCurl(Finger.Middle, FingerCurl.NoCurl, 1.0);
for (let finger of [Finger.Thumb, Finger.Ring, Finger.Pinky]) {
  VictoryGesture.addCurl(finger, FingerCurl.FullCurl, 1.0);
}