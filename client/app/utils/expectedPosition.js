const getExpectedPosition = (session) => {
    if (!session.playing) {
        return session.pausedPosition;
    }

    const elapsed = (Date.now() - session.playStartTime) / 1000;

    return session.pausedPosition + elapsed;
};

export default getExpectedPosition;