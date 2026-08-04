"use client";
import { useEffect, useRef, useState } from "react";
import { createSocket } from "../lib/socket";
import videos from "../lib/videos";

function DriftMeter({ driftMs }) {
    const clamped = Math.max(-1000, Math.min(1000, driftMs));
    const pct = (clamped / 1000) * 50; // -50%..+50% from center
    const color = Math.abs(driftMs) > 300 ? "bg-danger" : Math.abs(driftMs) > 100 ? "bg-warn" : "bg-good";

    return (
        <div className="relative h-1.5 bg-border rounded-full overflow-hidden">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-muted/50" />
            <div
                className={`absolute top-0 bottom-0 ${color}`}
                style={{
                    left: `${50 + Math.min(0, pct)}%`,
                    width: `${Math.abs(pct)}%`,
                }}
            />
        </div>
    );
}

export default function Controller() {
    const [session, setSession] = useState(null);
    const [displays, setDisplays] = useState({});
    const socketRef = useRef(null);

    useEffect(() => {
        const socket = createSocket();
        socketRef.current = socket;
        socket.on("control-update", setSession);
        socket.on("displays-status", setDisplays);
        return () => socket.disconnect();
    }, []);

    const emit = (event, payload) => socketRef.current?.emit(event, payload);

    if (!session) {
        return (
            <div className="p-6 text-muted font-mono text-sm">connecting to server…</div>
        );
    }

    const stateLabel = { playing: "Playing", loading: "Loading", paused: "Paused" };
    const stateColor = { playing: "bg-good", loading: "bg-warn", paused: "bg-muted" };

    return (
        <div className="flex flex-col h-full">
            <div className="px-6 py-5 border-b border-border">
                <h1 className="text-lg font-semibold tracking-tight">SyncPlay</h1>
                <p className="text-xs text-muted font-mono mt-0.5">controller</p>
            </div>

            <div className="p-6 space-y-6 flex-1 overflow-auto">
                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-wide text-muted">Video</label>
                    <select
                        value={session.videoId ?? ""}
                        onChange={(e) => emit("change-video", Number(e.target.value))}
                        className="w-full bg-surface-raised border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                        <option value="">Choose video</option>
                        {Object.entries(videos).map(([id]) => (
                            <option key={id} value={id}>Video {id}</option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => emit("play")}
                        className="flex-1 bg-good/10 text-good border border-good/30 rounded-lg py-2 text-sm font-medium hover:bg-good/20 transition-colors"
                    >
                        Play
                    </button>
                    <button
                        onClick={() => emit("pause")}
                        className="flex-1 bg-warn/10 text-warn border border-warn/30 rounded-lg py-2 text-sm font-medium hover:bg-warn/20 transition-colors"
                    >
                        Pause
                    </button>
                    <button
                        onClick={() => emit("restart")}
                        className="flex-1 bg-danger/10 text-danger border border-danger/30 rounded-lg py-2 text-sm font-medium hover:bg-danger/20 transition-colors"
                    >
                        Restart
                    </button>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-xs uppercase tracking-wide text-muted">
                        <span>Seek</span>
                        <span className="font-mono normal-case">{session.pausedPosition?.toFixed(1)}s</span>
                    </div>
                    <input
                        type="range" min="0" max="300"
                        value={session.pausedPosition}
                        onChange={(e) => emit("seek", Number(e.target.value))}
                        className="w-full accent-accent"
                    />
                </div>

                <div className="space-y-3">
                    <label className="text-xs uppercase tracking-wide text-muted">
                        Displays — {Object.keys(displays).length}
                    </label>

                    {Object.entries(displays).length === 0 ? (
                        <p className="text-sm text-muted">No displays connected.</p>
                    ) : (
                        <div className="space-y-2">
                            {Object.entries(displays).map(([id, d]) => {
                                const driftMs = d.drift != null ? Math.round(d.drift * 1000) : 0;
                                return (
                                    <div key={id} className="bg-surface-raised border border-border rounded-lg p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs text-muted truncate">{id.slice(0, 10)}…</span>
                                            <span className="flex items-center gap-1.5 text-xs">
                                                <span className={`w-1.5 h-1.5 rounded-full ${d.connected ? stateColor[d.state] ?? "bg-muted" : "bg-danger"}`} />
                                                {d.connected ? (stateLabel[d.state] ?? d.state) : "Unresponsive"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between font-mono text-xs text-muted">
                                            <span>{d.position?.toFixed(2)}s</span>
                                            <span>{driftMs >= 0 ? "+" : ""}{driftMs}ms</span>
                                        </div>
                                        <DriftMeter driftMs={driftMs} />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}