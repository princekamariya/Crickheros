import { useEffect, useState } from "react";
import axios from "axios";

const Predict = () => {
    const [teams, setTeams] = useState([]);
    const [ranks, setRanks] = useState([]);
    const [form, setForm] = useState({
        your_team: "",
        opposition_team: "",
        overs: "",
        runs: "",
        desired_position: "",
        toss_result: "",
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(""); 

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:3000/api/points-table"
                );
                const json = response.data;
                if (json.data) {
                    const table = json.data;
                    setTeams(table.map((row) => row.Team));
                    setRanks(table.map((row) => row["#"]));
                }
            } catch (err) {
                console.error("Error while loading points table", err);
            }
        };
        fetchListing();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.your_team === form.opposition_team) {
            setError("Your team and opposition team cannot be the same.");
            return;
        } else {
            setError("");
        }

        setLoading(true);
        setResult(null);
        try {
            const res = await axios.post(
                "http://localhost:3000/api/predict",
                form
            );
            setResult(res.data);
        } catch (err) {
            console.error("Error in predict", err);
            setError("Something went wrong while predicting.");
        }
        setLoading(false);
    };

    return (
        <div className="pt-20">
            <div className="max-w-xl mx-auto p-10 bg-white shadow rounded-lg">
                <h2 className="text-2xl font-bold mb-5">Predict Range</h2>

                {!result && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <p className="text-red-500 font-semibold">
                                {error}
                            </p>
                        )}

                        <div>
                            <label className="block mb-1 font-semibold">
                                Your Team
                            </label>
                            <select
                                name="your_team"
                                required
                                onChange={handleChange}
                                className="w-full border rounded p-2"
                            >
                                <option value="">Select Team</option>
                                {teams.map((name, i) => (
                                    <option key={i} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold">
                                Opposition Team
                            </label>
                            <select
                                name="opposition_team"
                                required
                                onChange={handleChange}
                                className="w-full border rounded p-2"
                            >
                                <option value="">Select Opponent</option>
                                {teams
                                    .filter((name) => name !== form.your_team)
                                    .map((name, i) => (
                                        <option key={i} value={name}>
                                            {name}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold">
                                Overs
                            </label>
                            <input
                                type="number"
                                name="overs"
                                required
                                onChange={handleChange}
                                className="w-full border rounded p-2"
                                placeholder="Enter overs"
                                min={1}
                                step={1}
                            />
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold">
                                Runs
                            </label>
                            <input
                                type="number"
                                name="runs"
                                required
                                onChange={handleChange}
                                className="w-full border rounded p-2"
                                placeholder="Enter runs"
                                min={0}
                                step={1}
                            />
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold">
                                Desired Position
                            </label>
                            <select
                                name="desired_position"
                                onChange={handleChange}
                                required
                                className="w-full border rounded p-2"
                            >
                                <option value="">Select Position</option>
                                {ranks.map((rank, i) => (
                                    <option key={i} value={rank}>
                                        {rank}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold">
                                Toss Result
                            </label>
                            <select
                                name="toss_result"
                                required
                                onChange={handleChange}
                                className="w-full border rounded p-2"
                            >
                                <option value="">Select</option>
                                <option value="1">
                                    Your Team Batting First
                                </option>
                                <option value="2">
                                    Your Team Balling First
                                </option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="bg-black text-white px-4 py-2 rounded cursor-pointer w-full"
                        >
                            {loading ? "Predicting..." : "Predict"}
                        </button>
                    </form>
                )}

                {result && (
                    <div className="mt-6 p-4 bg-gray-100 rounded">
                        {result.success ? (
                            result.possible === false ? (
                                <p className="font-semibold">
                                    {result.data.message}
                                </p>
                            ) : (
                                <div>
                                    <h3 className="text-lg font-bold mb-2">
                                        Prediction
                                    </h3>
                                    <p>
                                        <strong>Range:</strong>{" "}
                                        {result.data.min} -{" "}
                                        {result.data.max}
                                    </p>
                                    <p>
                                        <strong>Net RR Range:</strong>{" "}
                                        {result.data.min_nrr} -{" "}
                                        {result.data.max_nrr}
                                    </p>
                                </div>
                            )
                        ) : (
                            <p className="text-red-500 font-semibold">
                                Something went wrong server side
                            </p>
                        )}

                        <button
                            onClick={() => setResult(null)}
                            className="mt-4 bg-black text-white px-4 py-2 rounded cursor-pointer"
                        >
                            Predict Again
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Predict;
