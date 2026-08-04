"use client";
import { useEffect, useRef, useState } from "react";
import { createSocket } from "../lib/socket";
import videos from "../lib/videos";
import getExpectedPosition from "../utils/expectedPosition";

export default function Display({ label }) {
    const videoRef = useRef(null);
    const sessionRef = useRef(null);
    const [socketId, setSocketId] = useState(null);
    const [localState, setLocalState] = useState("loading");
    const [localDrift, setLocalDrift] = useState(0);
    const [localPosition, setLocalPosition] = useState(0);

    useEffect(() => {
        const socket = createSocket();

        socket.on("connect", () => {
            setSocketId(socket.id);
            socket.emit("register-display");
        });

        const applyState = (sessionState) => {
            sessionRef.current = sessionState;
            if (!videoRef.current) return;

            const videoPath = videos[sessionState.videoId];
            const fullSrc = videoPath ? window.location.origin + videoPath : "";

            if (videoPath && videoRef.current.src !== fullSrc) {
                videoRef.current.src = videoPath;
                videoRef.current.currentTime = getExpectedPosition(sessionState);
            }

            if (sessionState.playing) {
                if (videoRef.current.paused) {
                    videoRef.current.currentTime = getExpectedPosition(sessionState);
                    videoRef.current.play().catch((err) =>
                        console.warn("Playback blocked:", err.message)
                    );
                }
            } else if (!videoRef.current.paused) {
                videoRef.current.pause();
            }
        };

        socket.on("control-update", applyState);

        socket.on("force-seek", ({ position }) => {
            if (videoRef.current) videoRef.current.currentTime = position;
        });

        const heartbeat = setInterval(() => {
            const v = videoRef.current;
            if (!v) return;

            const isLoading = v.readyState < 3;
            const state = isLoading ? "loading" : v.paused ? "paused" : "playing";

            setLocalState(state);
            setLocalPosition(v.currentTime);

            if (sessionRef.current) {
                const expected = getExpectedPosition(sessionRef.current);
                setLocalDrift(v.currentTime - expected);
            }

            socket.emit("heartbeat", { position: v.currentTime, state });
        }, 500);

        const handleEnded = () => {
            socket.emit("ended", { position: videoRef.current.currentTime });
        };
        videoRef.current?.addEventListener("ended", handleEnded);

        return () => {
            clearInterval(heartbeat);
            videoRef.current?.removeEventListener("ended", handleEnded);
            socket.disconnect();
        };
    }, []);

    const stateColor = {
        playing: "bg-good",
        paused: "bg-warn",
        loading: "bg-muted",
    }[localState] ?? "bg-muted";

    const driftMs = Math.round(localDrift * 1000);
    const driftColor = Math.abs(driftMs) > 300 ? "text-danger" : "text-good";

    return (
        <div className="flex flex-col bg-surface border border-border rounded-xl overflow-hidden">
            <video ref={videoRef} controls muted className="w-full bg-black aspect-video" />

            <div className="px-4 py-3 space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between">
                    <span className="text-foreground font-semibold text-sm font-sans">
                        {label}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted">
                        <span className={`w-1.5 h-1.5 rounded-full ${stateColor}`} />
                        {localState}
                    </span>
                </div>
                <div className="text-muted truncate">id: {socketId ?? "connecting…"}</div>
                <div className="flex justify-between text-muted">
                    <span>pos {localPosition.toFixed(2)}s</span>
                    <span className={driftColor}>drift {driftMs >= 0 ? "+" : ""}{driftMs}ms</span>
                </div>
            </div>
        </div>
    );
}