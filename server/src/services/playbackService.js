const getExpectedPosition = require("../utils/expectedPosition");

const play = (session) => {
  if (session.playing) return;
  session.playing = true;
  session.playStartTime = Date.now();
  session.version++;
};

const pause = (session) => {
  if (!session.playing) return;
  session.pausedPosition = getExpectedPosition(session);
  session.playing = false;
  session.playStartTime = null;
  session.version++;
};

const seek = (session, position) => {
  if (typeof position !== "number" || isNaN(position) || position < 0) {
    position = 0;
  }
  session.pausedPosition = position;
  if (session.playing) session.playStartTime = Date.now();
  session.version++;
};

const restart = (session) => {
  session.pausedPosition = 0;
  if (session.playing) session.playStartTime = Date.now();
  session.version++;
};

const changeVideo = (session, videoId) => {
  session.videoId = videoId;
  session.pausedPosition = 0;
  session.playing = false;
  session.playStartTime = null;
  session.version++;
};

const end = (session, position) => {
  session.playing = false;
  session.pausedPosition = typeof position === "number" ? position : session.pausedPosition;
  session.playStartTime = null;
  session.version++;
};

module.exports = { play, pause, seek, restart, changeVideo, end };