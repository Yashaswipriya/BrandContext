const getExpectedPosition = require("../utils/expectedPosition");

const DRIFT_THRESHOLD_SECONDS = 0.3;
const CORRECTION_COOLDOWN_MS = 2000;

const calculateDrift = (reportedPosition, expectedPosition) => {
    return reportedPosition - expectedPosition;
};

const shouldCorrect = (display) => {
    if (Math.abs(display.drift) <= DRIFT_THRESHOLD_SECONDS) return false;
    if (display.lastCorrection && Date.now() - display.lastCorrection < CORRECTION_COOLDOWN_MS) return false;
    return true;
};

const updateDisplayStatus = (
    session,
    clientId,
    reportedPosition,
    state
    ) => {
    const expectedPosition = getExpectedPosition(session);

    const drift = calculateDrift(
        reportedPosition,
        expectedPosition
    );

    session.displays[clientId] = {
        ...session.displays[clientId],
        connected: true,
        position: reportedPosition,
        state,
        drift,
        lastHeartbeat: Date.now(),
    };

    return shouldCorrect(session.displays[clientId]);
};

module.exports = {
    calculateDrift,
    shouldCorrect,
    updateDisplayStatus,
};