const session = require("../state/session");
const playbackService = require("../services/playbackService");
const driftService = require("../services/driftService");
const getExpectedPosition = require("../utils/expectedPosition");

const STALE_MS = 3000;

const registerSocketHandlers = (io) => {
    setInterval(() => {
        let changed = false;
        for (const display of Object.values(session.displays)) {
            if (display.connected && Date.now() - display.lastHeartbeat > STALE_MS) {
                display.connected = false;
                changed = true;
            }
        }
        if (changed) io.emit("displays-status", session.displays);
    }, 1000);

    io.on("connection", (socket) => {
        socket.emit("control-update", session);
        socket.emit("displays-status", session.displays);

        socket.on("register-display", () => {
            socket.data.role = "display";
            session.displays[socket.id] = {
                ...session.displays[socket.id],
                connected: true,
                state: "loading",
                position: 0,
                drift: 0,
                lastHeartbeat: Date.now(),
            };
            io.emit("displays-status", session.displays);
        });

        socket.on("play", () => {
            playbackService.play(session);
            io.emit("control-update", session);
        });

        socket.on("pause", () => {
            playbackService.pause(session);
            io.emit("control-update", session);
        });

        socket.on("seek", (position) => {
            playbackService.seek(session, position);
            io.emit("control-update", session);
        });

        socket.on("restart", () => {
            playbackService.restart(session);
            io.emit("control-update", session);
        });

        socket.on("change-video", (videoId) => {
            playbackService.changeVideo(session, videoId);
            io.emit("control-update", session);
        });

        socket.on("ended", (data) => {
            playbackService.end(session, data?.position);
            io.emit("control-update", session);
        });

        socket.on("heartbeat", (data) => {
            if (socket.data.role !== "display") return;

            const needsCorrection = driftService.updateDisplayStatus(
                session,
                socket.id,
                data.position,
                data.state
            );

            if (needsCorrection) {
                const expectedPosition = getExpectedPosition(session);
                socket.emit("force-seek", { position: expectedPosition });
                session.displays[socket.id].lastCorrection = Date.now();
            }

            io.emit("displays-status", session.displays);
        });

        socket.on("disconnect", () => {
            delete session.displays[socket.id];
            io.emit("displays-status", session.displays);
        });
    });
};

module.exports = registerSocketHandlers;