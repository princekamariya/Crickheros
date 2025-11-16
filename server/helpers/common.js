/**
 * @function convertOverToBalls
 * this function will take overs as parameters and convert that into balls
 */
const convertOverToBalls = (strOvers) => {
    const intOvers = Number(strOvers.split(".")[0]);
    const intBalls = Number(strOvers.split(".")[1]);

    return Number(intOvers * 6 + (intBalls ? intBalls : 0));
};

/**
 * @function convertBallsToOver
 * this will take total balls as parameter and convert that into overs
 */
const convertBallsToOver = (intBalls) => {
    const intOvers = Math.floor(intBalls / 6);
    const intRemainingBalls = intBalls % 6;
    if (intRemainingBalls === 0) {
        return intOvers;
    }
    return intOvers + "." + intRemainingBalls;
};

/**
 * @function calculateNRR
 * this function will take totalForRuns, totalForBowls, totalAgainstRuns, totalAgainstBowls as parameter and calculate NRR and returns it.
 */
const calculateNRR = (
    intTotalForRuns,
    intTotalForBowls,
    intTotalAgainstRuns,
    intTotalAgainstBowls
) => {
    const intForOvers = Math.floor(intTotalForBowls / 6);
    const intForBalls = intTotalForBowls % 6;
    const floatForOvers = Number(intForOvers + "." + intForBalls);

    const intAgainstOvers = Math.floor(intTotalAgainstBowls / 6);
    const intAgainstBalls = intTotalAgainstBowls % 6;
    const floatAgainstOvers = Number(intAgainstOvers + "." + intAgainstBalls);

    return (
        intTotalForRuns / floatForOvers -
        intTotalAgainstRuns / floatAgainstOvers
    );
};

export { convertOverToBalls, calculateNRR, convertBallsToOver };
