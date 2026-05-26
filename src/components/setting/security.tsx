import { useState } from "react";
import { FaLock } from "react-icons/fa";
import SettingsNav from "./settingNav";
import { passwordChange } from "@/api/user";
import { PasswordUpdateRequest } from "@/types/user";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const ChangePassword = () => {
    const { logout } = useAuthStore()

    const [formData, setFormData] = useState({
        currentPassword: "",
        password: "",
        confirmPassword: "",
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
        setSuccess("");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const { currentPassword, password, confirmPassword } = formData;

        if (!currentPassword || !password || !confirmPassword) {
            setError("All fields are required.");
            return;
        }

        if (password.length < 8) {
            setError("New password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        // Simulate password update
        setTimeout(() => {
            const requestData: PasswordUpdateRequest = {
                currentPassword,
                password,
                rePassword: confirmPassword,
            };
            setIsLoading(true);
            passwordChange(requestData)
                .then(() => {
                    toast.success("Password updated successfully. Please log in again.");
                    setFormData({ currentPassword: "", password: "", confirmPassword: "" });
                    logout();
                })
                .catch((err: any) => {
                    const response = err?.response?.data;
                    let errorMessage = "";
                    if (Array.isArray(response?.errors) && response.errors.length > 0) {
                        errorMessage = response.errors.map((e: any) => e.message).join("\n");
                    } else {
                        errorMessage = response?.message || err?.message || "Failed to update password. Please try again.";
                    }
                    setError(errorMessage);
                    setIsLoading(false);
                });
        }, 1000);
    };

    return (
        <>
            <SettingsNav />
            <div className="flex justify-center items-center bg-gray-100 p-4">

                <div className="bg-white w-full max-w-sm mt-4 rounded-lg shadow-lg p-4">
                    <div className="flex items-center mb-6">
                        <FaLock className="text-blue-500 text-2xl mr-2" />
                        <h2 className="text-xl font-semibold text-gray-700">Change Password</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div >
                            <label className="block text-sm font-medium mb-1">Old Password</label>
                            <input
                                type="password"
                                name="currentPassword"
                                 placeholder="••••••••"
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200"
                                value={formData.currentPassword}
                                onChange={handleChange}
                            />
                            <Link
                                to="/auth/forgot-password"
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">New Password</label>
                            <input
                                type="password"
                                name="password"
                                 placeholder="••••••••"
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                 placeholder="••••••••"
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        {success && <p className="text-green-600 text-sm">{success}</p>}

                        <button
                            type="submit"
                            className="w-full bg-blue-500 text-white py-1 rounded hover:bg-blue-600 transition"
                        >
                            {isLoading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </div>
            </div>
        </>

    );
};

export default ChangePassword;
