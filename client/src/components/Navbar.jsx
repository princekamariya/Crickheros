import { Link } from "react-router-dom";

function Navbar() {
    return (
        <div>
            <nav className="w-full fixed bg-black text-white px-6 py-4 flex items-center">
                <h1 className="text-xl font-bold">CrickHeros</h1>
                <div className="ml-10">
                    <Link to="/" className="hover:text-gray-200 cursor-pointer">
                        Home
                    </Link>
                    <Link
                        to="/predict"
                        className="hover:text-gray-200 ml-5 cursor-pointer"
                    >
                        Predict
                    </Link>
                </div>
            </nav>
        </div>
    );
}

export default Navbar;
