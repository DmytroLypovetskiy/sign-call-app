//import VideoCall from "./components/VideoCall";
import HandTracking from "./components/HandTracking";
import './App.css';

function App() {
  
  return (
    <div style={{ position: "relative", width: 640, height: 480 }}>
      {/*<VideoCall ref={localVideoRef} />*/}
      <HandTracking />
  </div>
  );
}

export default App;
