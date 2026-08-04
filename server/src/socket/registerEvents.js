const session = require("../state/session");
const playbackService = require("../services/playbackService");
const driftService = require("../services/driftService");

const getExpectedPosition = require("../utils/expectedPosition");

const registerSocketHandlers = (io) => {
    io.on("connection", (socket) => {
        socket.emit("session-update", session);

        socket.on("play", () => {
            playbackService.play(session);
            io.emit("session-update", session);
        });

        socket.on("pause", () => {
            playbackService.pause(session);
            io.emit("session-update", session);
        });

        socket.on("seek", (position) => {
            playbackService.seek(session, position);
            io.emit("session-update", session);
        });

        socket.on("restart", () => {
            playbackService.restart(session);
            io.emit("session-update", session);
        });

        socket.on("change-video", (videoId) => {
            playbackService.changeVideo(session, videoId);
            io.emit("session-update", session);
        });

        socket.on("heartbeat", (data) => {
            const needsCorrection = driftService.updateDisplayStatus(
                session,
                socket.id,
                data.position,
                data.state
            );

            if (needsCorrection) {
                const expectedPosition = getExpectedPosition(session);

                socket.emit("force-seek", {
                    position: expectedPosition,
                });

                session.displays[socket.id].lastCorrection = Date.now();
            }

            io.emit("session-update", session);
        });

        socket.on("disconnect", () => {
            delete session.displays[socket.id];
            io.emit("session-update", session);
        });

    });
};

module.exports = registerSocketHandlers;