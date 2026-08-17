import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";
import HabitTable from "../components/HabitTable";

function Dashboard() {
    const { user, logout } = useContext(AuthContext);

    const [habits, setHabits] = useState([]);
    const [newHabit, setNewHabit] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch user's habits
    const fetchHabits = async () => {
        try {
            setError("");

            const response = await api.get("habits/");

            setHabits(response.data);
        } catch (error) {
            console.error("Error fetching habits:", error);

            setError("Could not load your habits.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHabits();
    }, []);

    // Add a new habit
    const addHabit = async (e) => {
        e.preventDefault();

        if (!newHabit.trim()) {
            return;
        }

        try {
            setError("");

            const response = await api.post("habits/", {
                name: newHabit,
            });

            setHabits((previousHabits) => [
                ...previousHabits,
                response.data,
            ]);

            setNewHabit("");
        } catch (error) {
            console.error("Error adding habit:", error);

            setError("Could not add the habit.");
        }
    };

    // Delete a habit
    const deleteHabit = async (id) => {
        try {
            setError("");

            await api.delete(`habits/${id}/`);

            setHabits((previousHabits) =>
                previousHabits.filter(
                    (habit) => habit.id !== id
                )
            );
        } catch (error) {
            console.error("Error deleting habit:", error);

            setError("Could not delete the habit.");
        }
    };

    return (
        <div
            style={{
                maxWidth: "1000px",
                margin: "0 auto",
                padding: "30px",
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "30px",
                }}
            >
                <div>
                    <h1>Habit Tracker</h1>

                    <p>
                        Welcome,{" "}
                        <strong>
                            {user?.username}
                        </strong>
                        !
                    </p>
                </div>

                <button onClick={logout}>
                    Logout
                </button>
            </div>

            <hr />

            {/* Add Habit */}
            <section style={{ marginTop: "25px" }}>
                <h2>Add a Habit</h2>

                <form
                    onSubmit={addHabit}
                    style={{
                        display: "flex",
                        gap: "10px",
                    }}
                >
                    <input
                        type="text"
                        placeholder="Example: Drink Water"
                        value={newHabit}
                        onChange={(e) =>
                            setNewHabit(e.target.value)
                        }
                    />

                    <button type="submit">
                        Add Habit
                    </button>
                </form>
            </section>

            {/* Error */}
            {error && (
                <p
                    style={{
                        marginTop: "15px",
                    }}
                >
                    {error}
                </p>
            )}

            <hr
                style={{
                    margin: "30px 0",
                }}
            />

            {/* Habits */}
            <section>
                <h2>My Habits</h2>

                {loading ? (
                    <p>Loading habits...</p>
                ) : habits.length === 0 ? (
                    <p>
                        No habits added yet. Add your
                        first habit above!
                    </p>
                ) : (
                    <>
                        {/* Habit list */}
                        <ul>
                            {habits.map((habit) => (
                                <li
                                    key={habit.id}
                                    style={{
                                        marginBottom: "8px",
                                    }}
                                >
                                    {habit.name}

                                    <button
                                        onClick={() =>
                                            deleteHabit(
                                                habit.id
                                            )
                                        }
                                        style={{
                                            marginLeft: "10px",
                                        }}
                                    >
                                        Delete
                                    </button>
                                </li>
                            ))}
                        </ul>

                        {/* Weekly Tracker */}
                        <HabitTable
                            habits={habits}
                        />
                    </>
                )}
            </section>
        </div>
    );
}

export default Dashboard;