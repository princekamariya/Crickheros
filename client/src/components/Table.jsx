import { useEffect, useState } from "react";

function PointsTable() {
    const [tableData, setTableData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPointsTable = async () => {
        try {
            const response = await fetch(
                "http://localhost:3000/api/points-table"
            );
            const json = await response.json();

            if (json.data) {
                setTableData(json.data);
            }
        } catch (error) {
            setError("Failed to load points table", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPointsTable();
    }, []);

    if (loading)
        return (
            <div className="text-center py-10 text-blue-600">
                Loading Points Table...
            </div>
        );

    if (error)
        return <div className="text-center py-10 text-red-600">{error}</div>;

    return (
        <div className="p-20">
            <h2 className="text-2xl font-bold mb-4 text-center">
                Points Table
            </h2>

            <div className="overflow-x-auto">
                <table className="min-w-full bg-white shadow-md rounded-lg ">
                    <thead className="bg-gray-100">
                        <tr className="text-left text-gray-700">
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Team</th>
                            <th className="px-4 py-3">Matches</th>
                            <th className="px-4 py-3">Won</th>
                            <th className="px-4 py-3">Lost</th>
                            <th className="px-4 py-3">NRR</th>
                            <th className="px-4 py-3">Points</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tableData.map((item, index) => (
                            <tr key={index} className="border-b">
                                <td className="px-4 py-3">{item["#"]}</td>
                                <td className="px-4 py-3 font-medium">
                                    {item.Team}
                                </td>
                                <td className="px-4 py-3">{item.Matches}</td>
                                <td className="px-4 py-3">{item.Won}</td>
                                <td className="px-4 py-3">{item.Lost}</td>
                                <td className="px-4 py-3">{item.NRR}</td>
                                <td className="px-4 py-3 font-bold">
                                    {item.Pts}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default PointsTable;
