import React, { useRef } from "react";
//import VideoCall from "./components/VideoCall";
import HandSignDetector from "./components/HandSignDetector";
import './App.css';

function App() {
  const localVideoRef = useRef();
  
  return (
    <div style={{ position: "relative" }}>
      {/*<VideoCall ref={localVideoRef} />*/}
      <HandSignDetector videoRef={localVideoRef} />
    </div>
  );
}

export default App;
