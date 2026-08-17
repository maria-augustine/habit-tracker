import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

function Register() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post("register/", {
                username: username,
                password: password,
            });

            console.log("Registration successful:", response.data);

            setSuccess("Account created successfully!");

            setTimeout(() => {
                navigate("/login");
            }, 1000);

        } catch (error) {
            console.error("Registration error:", error);
            console.error("Server response:", error.response?.data);

            if (error.response?.data?.username) {
                setError(
                    `Username: ${error.response.data.username[0]}`
                );
            } else if (error.response?.data?.password) {
                setError(
                    `Password: ${error.response.data.password[0]}`
                );
            } else if (error.response?.data?.detail) {
                setError(error.response.data.detail);
            } else {
                setError(
                    "Could not connect to the server."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1>Habit Tracker</h1>

            <h2>Create Account</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Username</label>
                    <br />

                    <input
                        type="text"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />
                </div>

                <br />

                <div>
                    <label>Password</label>
                    <br />

                    <input
                        type="password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />
                </div>

                <br />

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Creating..." : "Register"}
                </button>
            </form>

            {error && (
                <p>{error}</p>
            )}

            {success && (
                <p>{success}</p>
            )}

            <p>
                Already have an account?{" "}
                <Link to="/login">
                    Login
                </Link>
            </p>
        </div>
    );
}

export default Register;