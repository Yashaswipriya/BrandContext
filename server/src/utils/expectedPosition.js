function getExpectedPosition(session) {
  if (!session.playing) {
    return session.pausedPosition;
  }

  const elapsedSeconds = (Date.now() - session.playStartTime) / 1000;
  return session.pausedPosition + elapsedSeconds;
}

module.exports = getExpectedPosition;