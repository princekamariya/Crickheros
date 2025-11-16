import request from "supertest";
import app from "../app";

describe("POST api/predict-range Rajasthan Royals vs Delhi Capitals", () => {
    test("Rajasthan bat first range", async () => {
        const body = {
            your_team: "Rajasthan Royals",
            opposition_team: "Delhi Capitals",
            overs: 20,
            runs: 120,
            desired_position: 3,
            toss_result: 1,
        };

        const res = await request(app).post("/api/predict").send(body);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);

        const text = res.body.data;

        expect(text).toContain("Rajasthan Royals score 120 runs");
        expect(text).toContain("restrict Delhi Capitals between 70 to 119");
        expect(text).toContain(
            "Revised NRR of Rajasthan Royals will be between 0.282 to 0.593"
        );
    });

    test("Delhi bat first range", async () => {
        const body = {
            your_team: "Rajasthan Royals",
            opposition_team: "Delhi Capitals",
            overs: 20,
            runs: 119,
            desired_position: 3,
            toss_result: 2,
        };

        const res = await request(app).post("/api/predict").send(body);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);

        const text = res.body.data;

        expect(text).toContain("need to chase 119 runs");
        expect(text).toContain("between 14.4 overs and 20 Overs");
        expect(text).toContain(
            "Revised NRR of Rajasthan Royals will be between 0.282 to 0.573"
        );
    });
});
