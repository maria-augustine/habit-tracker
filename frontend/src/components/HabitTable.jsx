import { useEffect, useState } from "react";
import api from "../api/axios";

function getWeekDates() {
    const today = new Date();
    const day = today.getDay();

    // Monday = 0
    const monday = new Date(today);
    const diff = day === 0 ? -6 : 1 - day;

    monday.setDate(today.getDate() + diff);

    const dates = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        dates.push(date);
    }

    return dates;
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function HabitTable({ habits, onHabitChanged }) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const weekDates = getWeekDates();

    useEffect(() => {
        loadLogs();
    }, [habits]);

    const loadLogs = async () => {
        try {
            const response = await api.get("habit-logs/");
            setLogs(response.data);
        } catch (error) {
            console.error("Error loading habit logs:", error);
        } finally {
            setLoading(false);
        }
    };

    const getLog = (habitId, date) => {
        return logs.find(
            (log) =>
                log.habit === habitId &&
                log.date === formatDate(date)
        );
    };

    const toggleHabit = async (habitId, date) => {
        const dateString = formatDate(date);
        const existingLog = getLog(habitId, date);

        try {
            if (existingLog) {
                const response = await api.patch(
                    `habit-logs/${existingLog.id}/`,
                    {
                        is_done: !existingLog.is_done,
                    }
                );

                setLogs((previousLogs) =>
                    previousLogs.map((log) =>
                        log.id === existingLog.id
                            ? response.data
                            : log
                    )
                );
            } else {
                const response = await api.post(
                    "habit-logs/",
                    {
                        habit: habitId,
                        date: dateString,
                        is_done: true,
                    }
                );

                setLogs((previousLogs) => [
                    ...previousLogs,
                    response.data,
                ]);
            }
        } catch (error) {
            console.error(
                "Error updating habit:",
                error.response?.data || error
            );
        }
    };

    if (loading) {
        return <p>Loading tracker...</p>;
    }

    return (
        <div>
            <h2>Weekly Habit Tracker</h2>

            <div style={{ overflowX: "auto" }}>
                <table border="1" cellPadding="10">
                    <thead>
                        <tr>
                            <th>Habit</th>

                            {weekDates.map((date) => (
                                <th key={formatDate(date)}>
                                    {date.toLocaleDateString("en-US", {
                                        weekday: "short",
                                    })}
                                    <br />
                                    {date.getDate()}/
                                    {date.getMonth() + 1}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {habits.map((habit) => (
                            <tr key={habit.id}>
                                <td>
                                    <strong>{habit.name}</strong>
                                </td>

                                {weekDates.map((date) => {
                                    const log = getLog(
                                        habit.id,
                                        date
                                    );

                                    const completed =
                                        log?.is_done === true;

                                    return (
                                        <td
                                            key={formatDate(date)}
                                            onClick={() =>
                                                toggleHabit(
                                                    habit.id,
                                                    date
                                                )
                                            }
                                            style={{
                                                cursor: "pointer",
                                                textAlign: "center",
                                                fontSize: "24px",
                                            }}
                                        >
                                            {completed
                                                ? "✅"
                                                : "⬜"}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default HabitTable;