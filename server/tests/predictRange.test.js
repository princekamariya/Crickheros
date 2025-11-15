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

        const response = await request(app).post("/api/predict").send(body);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data.min).toBe(69);
        expect(response.body.data.max).toBe(120);
        expect(response.body.data.min_nrr).toBeCloseTo(0.271, 2);
        expect(response.body.data.max_nrr).toBeCloseTo(0.595, 2);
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

        const response = await request(app).post("/api/predict").send(body);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data.min).toBe("14.2");
        expect(response.body.data.max).toBe(20);
        expect(response.body.data.min_nrr).toBeCloseTo(0.278, 2);
        expect(response.body.data.max_nrr).toBeCloseTo(0.595, 2);
    });
});
