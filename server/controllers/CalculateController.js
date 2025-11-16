import readXlsxFile from "read-excel-file/node";
import { fileURLToPath } from "url";
import path from "path";
import {
    calculateNRR,
    convertBallsToOver,
    convertOverToBalls,
} from "../helpers/common.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// this is excel file schema that I am currently using
const objSheetSchema = {
    "#": {
        column: "#",
        prop: "#",
        type: Number,
    },
    Team: {
        column: "Team",
        prop: "Team",
        type: String,
    },
    Matches: {
        column: "Matches",
        prop: "Matches",
        type: Number,
    },
    Won: {
        column: "Won",
        prop: "Won",
        type: Number,
    },
    Lost: {
        column: "Lost",
        prop: "Lost",
        type: Number,
    },
    NRR: {
        column: "NRR",
        prop: "NRR",
        type: Number,
    },
    For: {
        column: "For",
        prop: "For",
        type: String,
    },
    Against: {
        column: "Against",
        prop: "Against",
        type: String,
    },
    Pts: {
        column: "Pts",
        prop: "Pts",
        type: Number,
    },
};

/**
 * @function list
 * this will get data of points table from excel sheet and returns it as response
 */
const list = async (req, res) => {
    try {
        const filePath = path.join(__dirname, "../others/Points_Table.xlsx");
        const objData = await readXlsxFile(filePath, {
            schema: objSheetSchema,
        });

        return res.status(200).json({ success: true, data: objData.rows });
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ success: false, error: "Internal Server Error" });
    }
};

/**
 * @function predictRange
 * this function will preduct range of score or over based on toss result and predict range of net runrate and returns it if it's possible to reach at desired possition
 */
/**
 * My thought of process for predictRange
 * there are two scenarios either we need to defend the score or we need to chase
 * there will be desired position which we are aiming to reach
 * for that we need to check there may be two cases like the team we are facing that team is there at our desired position or not
 * we need to check NRR of team which is just above from the desired position because our NRR should be less than that team otherwise we will reach 1 above position than our desired position
 * may be our desired position could be 1 so there will be no team above our team that is edge case here
 * we need to check opposition netRR also every time if that opposition team current points table position is our desired position or opposition team's current position in points table is just above our desired position because for that reason every time opposition netRR will also change
 */
const predictRange = async (req, res) => {
    // getting required body parameters
    const strYourTeam = req.body.your_team;
    const strOppositionTeam = req.body.opposition_team;
    const intOvers = req.body.overs;
    const intDesiredPosition = req.body.desired_position;
    const intTossResult = req.body.toss_result; // 1 - Batting First, 2 - Bowling First
    const intRuns = req.body.runs;

    // reading data from excel file
    const filePath = path.join(__dirname, "../others/Points_Table.xlsx");
    const arrObjData = await readXlsxFile(filePath, {
        schema: objSheetSchema,
    });

    // finding our team from data from excel file
    const objTeam = arrObjData.rows.find((objData) => {
        return objData.Team === strYourTeam;
    });

    // finging opposition team from data from excel file
    const objOppositionTeam = arrObjData.rows.find((objData) => {
        return objData.Team === strOppositionTeam;
    });

    // desired net runrate to reach at that desired position in points table
    let floatDesiredNRR = arrObjData.rows[intDesiredPosition - 1].NRR;
    let intDesiredPoints = arrObjData.rows[intDesiredPosition - 1].Pts;
    const strTeamPresentAtDesiredPosition =
        arrObjData.rows[intDesiredPosition - 1].Team;

    if (intDesiredPoints !== objTeam.Pts + 2) {
        return res.status(200).json({
            success: true,
            possible: false,
            data: "Not Possible to Reach at desired position.",
        });
    }

    if (intDesiredPosition > objTeam["#"]) {
        return res.status(200).json({
            success: true,
            possible: false,
            data: "You are aiming to rank down your position",
        });
    }

    if (intTossResult === 1) {
        // this is first case where if our teams comes for batting first and they need to defend the total score
        const intTotalForRuns =
            Number(objTeam.For.split("/")[0]) + Number(intRuns);
        const intTotalForOvers =
            convertOverToBalls(objTeam.For.split("/")[1]) +
            convertOverToBalls(`${intOvers}`);
        const intTotalAgainstOvers =
            convertOverToBalls(objTeam.Against.split("/")[1]) +
            convertOverToBalls(`${intOvers}`);

        // this array will store all the possible score and net runrate for which desired position can be reached
        const arrPossibilities = [];
        for (
            let intOppositionRuns = 0;
            intOppositionRuns < intRuns;
            intOppositionRuns++
        ) {
            // for each iteration total against runs will be diff so calculating that here
            const intTotalAgainstRuns =
                Number(objTeam.Against.split("/")[0]) +
                Number(intOppositionRuns);

            // according to total for runs, total for overs, total against runs and total against overs net run rate will be calculated
            const floatNRR = calculateNRR(
                intTotalForRuns,
                intTotalForOvers,
                intTotalAgainstRuns,
                intTotalAgainstOvers
            );

            // for calculating opposition net run rate we need opposition for runs, oppostion against runs, opposition for overs and opposition against overs.
            const intOppForRuns =
                Number(objOppositionTeam.For.split("/")[0]) +
                Number(intOppositionRuns);
            const intOppAgainstRuns =
                Number(objOppositionTeam.Against.split("/")[0]) +
                Number(intRuns);
            const intOppForOvers =
                convertOverToBalls(objOppositionTeam.For.split("/")[1]) +
                convertOverToBalls(`${intOvers}`);
            const intOppAgainstOvers =
                convertOverToBalls(objOppositionTeam.Against.split("/")[1]) +
                convertOverToBalls(`${intOvers}`);

            // calculating opposition net run rate
            const oppositionNRR = calculateNRR(
                intOppForRuns,
                intOppForOvers,
                intOppAgainstRuns,
                intOppAgainstOvers
            );

            // for handling scenario like opposition team is present at our desired position
            if (strTeamPresentAtDesiredPosition === strOppositionTeam) {
                const floatNewDesiredNRR = oppositionNRR;
                // if desired position is first place then we need to check only 2nd position net run rate only and our NRR should be greater that it
                if (intDesiredPosition === 1) {
                    if (floatNRR > floatNewDesiredNRR) {
                        arrPossibilities.push({
                            intOppositionRuns,
                            floatNRR,
                        });
                    }
                } else {
                    // if desired position is not 1st then we need to net run rate of team that is present just above our desired net run rate
                    const floatNRRAbove =
                        arrObjData.rows[intDesiredPosition - 2].NRR;
                    if (
                        floatNRR > floatNewDesiredNRR &&
                        floatNRR < floatNRRAbove
                    ) {
                        arrPossibilities.push({
                            intOppositionRuns,
                            floatNRR,
                        });
                    }
                }
            } else {
                // for handling case when opponent team is not present at our desired position
                if (intDesiredPosition === 1) {
                    if (floatNRR > floatDesiredNRR) {
                        arrPossibilities.push({
                            intOppositionRuns,
                            floatNRR,
                        });
                    }
                } else {
                    // but edge case is here may be team present just above our desired position could be opposition team so that case is handled here
                    const strTeamPresentAtAboveDesiredPosition =
                        arrObjData.rows[intDesiredPosition - 2].Team;
                    if (
                        strTeamPresentAtAboveDesiredPosition ===
                        strOppositionTeam
                    ) {
                        const floatChangingNRR = oppositionNRR;
                        if (floatChangingNRR >= floatDesiredNRR) {
                            if (
                                floatNRR > floatDesiredNRR &&
                                floatNRR < floatChangingNRR
                            ) {
                                arrPossibilities.push({
                                    intOppositionRuns,
                                    floatNRR,
                                });
                            }
                        } else {
                            if (
                                floatNRR < floatDesiredNRR &&
                                floatNRR > floatChangingNRR
                            ) {
                                arrPossibilities.push({
                                    intOppositionRuns,
                                    floatNRR,
                                });
                            }
                        }
                    } else {
                        // if opposition team is neither at desired place nor its just above place then this is simple scenario we need to handle
                        const floatNRRAbove =
                            arrObjData.rows[intDesiredPosition - 2].NRR;
                        if (
                            floatNRR > floatDesiredNRR &&
                            floatNRR < floatNRRAbove
                        ) {
                            arrPossibilities.push({
                                intOppositionRuns,
                                floatNRR,
                            });
                        }
                    }
                }
            }
        }
        // for handling possiblity that we can not reach at position which we are aiming
        if (arrPossibilities.length === 0) {
            return res.status(200).json({
                success: true,
                possible: false,
                data: "Not Possible to Reach at desired position",
            });
        }
        return res.status(200).json({
            success: true,
            possible: true,
            data: `If ${
                objTeam.Team
            } score ${intRuns} runs in ${intOvers} overs. ${
                objTeam.Team
            } need to restrict ${objOppositionTeam.Team} between ${
                arrPossibilities[0].intOppositionRuns
            } to ${
                arrPossibilities[arrPossibilities.length - 1].intOppositionRuns
            } runs in ${intOvers}. Revised NRR of ${
                objTeam.Team
            } will be between ${Number(
                Number(
                    arrPossibilities[arrPossibilities.length - 1].floatNRR
                ).toFixed(3)
            )} to ${Number(Number(arrPossibilities[0].floatNRR).toFixed(3))}.`,
        });
    } else {
        // this is case when our team is bowling first so we need to chase runs in specific overs
        const intTotalForRuns =
            Number(objTeam.For.split("/")[0]) + Number(intRuns) + 1;
        const intTotalAgainstRuns =
            Number(objTeam.Against.split("/")[0]) + Number(intRuns);
        const intTotalAgainstOvers =
            Number(convertOverToBalls(objTeam.Against.split("/")[1])) +
            Number(convertOverToBalls(`${intOvers}`));

        // logic is same as above there will be certain possibility and in that maximum and minimum will net run rate possibility we will return
        const arrPossibilities = [];
        for (let intForBowls = 1; intForBowls <= intOvers * 6; intForBowls++) {
            const intTotalForOvers =
                Number(convertOverToBalls(objTeam.For.split("/")[1])) +
                intForBowls;
            // calculating net run rate for our team
            const floatNRR = calculateNRR(
                intTotalForRuns,
                intTotalForOvers,
                intTotalAgainstRuns,
                intTotalAgainstOvers
            );

            // calculating net run rate for opponent team
            const intOppForRuns =
                Number(objOppositionTeam.For.split("/")[0]) + Number(intRuns);
            const intOppAgainstRuns =
                Number(objOppositionTeam.Against.split("/")[0]) +
                Number(intRuns) +
                1;
            const intOppForOvers =
                convertOverToBalls(objOppositionTeam.For.split("/")[1]) +
                convertOverToBalls(`${intOvers}`);
            const intOppAgainstOvers =
                convertOverToBalls(objOppositionTeam.Against.split("/")[1]) +
                intForBowls;
            const oppositionNRR = calculateNRR(
                intOppForRuns,
                intOppForOvers,
                intOppAgainstRuns,
                intOppAgainstOvers
            );

            // same scenarios are there like if opposition team is present at our desired position so handled that scenario
            if (strTeamPresentAtDesiredPosition === strOppositionTeam) {
                const floatNewDesiredNRR = oppositionNRR;
                // if desired position is one then handled that scanario
                if (intDesiredPosition === 1) {
                    if (floatNRR > floatNewDesiredNRR) {
                        arrPossibilities.push({
                            intForBowls,
                            floatNRR,
                        });
                    }
                } else {
                    // checking netRR of team that is just above from that position handled that scenario
                    const floatNRRAbove =
                        arrObjData.rows[intDesiredPosition - 2].NRR;
                    if (
                        floatNRR > floatNewDesiredNRR &&
                        floatNRR < floatNRRAbove
                    ) {
                        arrPossibilities.push({
                            intForBowls,
                            floatNRR,
                        });
                    }
                }
            } else {
                // if opponent team is not present at desired position which we are looking than possible scanrios
                // first one is we are looking for first position so handled that one
                if (intDesiredPosition == 1) {
                    if (floatNRR > floatDesiredNRR) {
                        arrPossibilities.push({
                            intForBowls,
                            floatNRR,
                        });
                    }
                } else {
                    // if we are not aiming for first place then we need to check for team which is just above from our desired  position
                    const strTeamPresentAtAboveDesiredPosition =
                        arrObjData.rows[intDesiredPosition - 2].Team;
                    // if opponent team is the only team which is just above our desired position so handled that scenario
                    if (
                        strTeamPresentAtAboveDesiredPosition ===
                        strOppositionTeam
                    ) {
                        const floatChangingNRR = oppositionNRR;
                        if (floatChangingNRR >= floatDesiredNRR) {
                            if (
                                floatNRR > floatDesiredNRR &&
                                floatNRR < floatChangingNRR
                            ) {
                                arrPossibilities.push({
                                    intForBowls,
                                    floatNRR,
                                });
                            }
                        } else {
                            if (
                                floatNRR < floatDesiredNRR &&
                                floatNRR > floatChangingNRR
                            ) {
                                arrPossibilities.push({
                                    intForBowls,
                                    floatNRR,
                                });
                            }
                        }
                    } else {
                        // if simple case is there that neither at our desired position or its just above position our opponent team is there
                        const floatNRRAbove =
                            arrObjData.rows[intDesiredPosition - 2].NRR;
                        if (
                            floatNRR > floatDesiredNRR &&
                            floatNRR < floatNRRAbove
                        ) {
                            arrPossibilities.push({
                                intForBowls,
                                floatNRR,
                            });
                        }
                    }
                }
            }
        }

        if (arrPossibilities.length === 0) {
            return res.status(200).json({
                success: true,
                possible: false,
                data: "Not Possible to Reach at desired position",
            });
        }
        return res.status(200).json({
            success: true,
            possible: true,
            data: `${
                objTeam.Team
            } need to chase ${intRuns} runs between ${convertBallsToOver(
                arrPossibilities[0].intForBowls
            )} overs and ${convertBallsToOver(
                arrPossibilities[arrPossibilities.length - 1].intForBowls
            )} Overs. Revised NRR of ${objTeam.Team} will be between ${Number(
                Number(
                    arrPossibilities[arrPossibilities.length - 1].floatNRR
                ).toFixed(3)
            )} to ${Number(Number(arrPossibilities[0].floatNRR).toFixed(3))}`,
        });
    }
};

export { list, predictRange };
