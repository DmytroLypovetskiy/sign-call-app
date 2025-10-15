import React, { useEffect, useRef, useState } from "react";
import Peer from "simple-peer";

export default function VideoCall() {
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const [peer, setPeer] = useState(null);

  useEffect(() => {
    async function init() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localVideoRef.current.srcObject = stream;

      const p = new Peer({ initiator: true, trickle: false, stream });
      p.on("signal", data => {
        console.log("Send this signal to peer:", JSON.stringify(data));
      });
      p.on("stream", remoteStream => {
        remoteVideoRef.current.srcObject = remoteStream;
      });

      setPeer(p);
    }
    init();
  }, []);

  // Для приёма сигнала от второго участника
  const handleReceiveSignal = (signalData) => {
    peer.signal(JSON.parse(signalData));
  };

  return (
    <div>
      <video ref={localVideoRef} autoPlay playsInline muted width={320} />
      <video ref={remoteVideoRef} autoPlay playsInline width={320} />
      <textarea placeholder="Paste signal here" onBlur={e => handleReceiveSignal(e.target.value)} />
    </div>
  );
}
