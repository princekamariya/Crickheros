import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Table from "./components/Table";
import Predict from "./components/Predict";

function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Routes>
                <Route path="/" element={<Table />} />
                <Route path="/predict" element={<Predict />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
