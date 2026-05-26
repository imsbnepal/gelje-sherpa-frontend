import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const BackButton = () => {
    const navigate = useNavigate();
    return (
        <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center mb-4 text-blue-600 hover:text-blue-800 transition hover:cursor-pointer"
        >
            <FaArrowLeft className="text-2xl mr-2" />
            <span className="font-semibold text-lg">Back</span>
        </button>
    );
};

export default BackButton;