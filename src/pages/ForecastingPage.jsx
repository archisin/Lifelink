import { useState, useEffect } from "react";
import { Calendar, Clock, Activity, Pill, AlertCircle, Bell, Check, Utensils, Loader2 } from "lucide-react";
import Button from "../components/ui/Button";
import PrescriptionUpload from "../components/PrescriptionUpload";
import { requestNotificationPermission, sendNotification, sendEmailSimulation } from "../lib/notifications";
import { motion } from "framer-motion";
import { getChatResponse } from "../lib/gemini-ai";

const ForecastingPage = () => {
    const [medications, setMedications] = useState([]);
    const [patientName, setPatientName] = useState("");
    const [upcomingCheckups, setUpcomingCheckups] = useState([
        { doctor: "Dr. Sarah Smith", type: "Cardiology Follow-up", date: "Tomorrow, 10:00 AM" },
        { doctor: "Dr. James Wilson", type: "Skin Allergy Test", date: "Nov 25, 02:30 PM" },
    ]);

    // Diet Plan State
    const [sickness, setSickness] = useState("");
    const [dietPlan, setDietPlan] = useState(null);
    const [isGeneratingDiet, setIsGeneratingDiet] = useState(false);

    useEffect(() => {
        requestNotificationPermission();
    }, []);

    const handleScanComplete = (data) => {
        setMedications(data.medications);
        setPatientName(data.patientName);

        if (data.checkup) {
            setUpcomingCheckups([data.checkup]);
        }

        sendNotification("Prescription Scanned!", `Schedule updated for ${data.patientName}`);
    };

    const handleMarkTaken = (index) => {
        const updatedMeds = [...medications];
        const med = updatedMeds[index];
        med.status = "Taken";
        setMedications(updatedMeds);

        const isLate = Math.random() > 0.7;

        if (isLate) {
            sendNotification("Schedule Adjusted", `You took ${med.name} late. Next reminder set for +4 hours.`);
        } else {
            sendNotification("Great Job!", `You took ${med.name} on time.`);
            sendEmailSimulation("user@example.com", med.name);
        }
    };

    const generateDietPlan = async () => {
        if (!sickness.trim()) return;

        setIsGeneratingDiet(true);
        setDietPlan(null);

        try {
            const prompt = `
                Generate a 7-day diet plan for a patient suffering from "${sickness}".
                Return the response as a strict JSON array of objects, where each object represents a day.
                Format:
                [
                    { "day": "Day 1", "meals": "Breakfast: Oatmeal, Lunch: Soup, Dinner: Salad" },
                    ...
                ]
                Do not include markdown formatting. Return ONLY the JSON.
            `;

            // We pass a dummy history to use the chat function, or we could add a simple generate function.
            // Reusing getChatResponse for simplicity, treating it as a single turn.
            const response = await getChatResponse([], prompt);

            // Extract JSON array robustly in case Gemma includes conversational text
            const match = response.match(/\[[\s\S]*\]/);
            if (!match) throw new Error("Could not find JSON array in the response.");
            const parsedPlan = JSON.parse(match[0]);
            setDietPlan(parsedPlan);
        } catch (error) {
            console.error("Diet Plan Error:", error);
            alert("Failed to generate diet plan. Please try again.");
        } finally {
            setIsGeneratingDiet(false);
        }
    };

    return (
        <div className="pt-24 pb-12 min-h-screen">
            <div className="container mx-auto px-4">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-500">
                        <Activity className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">Health Forecasting</h1>
                        <p className="text-gray-400">AI-powered predictions and medication schedule</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-12 gap-8">
                    {/* Left Column: Upload & Diet Plan */}
                    <div className="md:col-span-8 space-y-8">
                        {/* AI Scanner */}
                        <PrescriptionUpload onScanComplete={handleScanComplete} />

                        {/* Diet Plan Generator */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Utensils className="w-5 h-5 text-primary" />
                                7-Day Recovery Diet Plan
                            </h2>

                            <div className="flex gap-4 mb-6">
                                <input
                                    type="text"
                                    placeholder="Enter your sickness (e.g., Flu, Fever, Diabetes)"
                                    className="flex-1 bg-dark border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                                    value={sickness}
                                    onChange={(e) => setSickness(e.target.value)}
                                />
                                <Button onClick={generateDietPlan} disabled={isGeneratingDiet || !sickness}>
                                    {isGeneratingDiet ? <Loader2 className="animate-spin" /> : "Generate Plan"}
                                </Button>
                            </div>

                            {isGeneratingDiet && (
                                <p className="text-sm text-yellow-500 mb-4 animate-pulse">
                                    AI is generating your custom diet plan. Since it's running locally, this could take 1-3 minutes. Please wait...
                                </p>
                            )}

                            {dietPlan && (
                                <div className="space-y-4">
                                    {dietPlan.map((day, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="p-4 rounded-xl bg-white/5 border border-white/10"
                                        >
                                            <h3 className="font-bold text-primary mb-2">{day.day}</h3>
                                            <p className="text-gray-300 text-sm">{day.meals}</p>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {!dietPlan && !isGeneratingDiet && (
                                <div className="text-center py-8 text-gray-500">
                                    <Utensils className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>Enter your condition to get a personalized diet plan.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Schedule & Checkups */}
                    <div className="md:col-span-4 space-y-6">
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                        <Pill className="w-5 h-5 text-secondary" />
                                        Medication
                                    </h2>
                                    {patientName && <p className="text-sm text-primary mt-1">Patient: {patientName}</p>}
                                </div>
                                <Bell className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer" />
                            </div>

                            <div className="space-y-4">
                                {medications.length === 0 ? (
                                    <div className="text-center py-8 text-gray-400">
                                        <Pill className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                        <p>No medications scheduled.</p>
                                        <p className="text-xs">Scan a prescription to get started.</p>
                                    </div>
                                ) : (
                                    medications.map((med, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2 rounded-lg ${med.status === 'Taken' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-gray-700 text-gray-400'}`}>
                                                    {med.status === 'Taken' ? <Check className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold">{med.name}</h3>
                                                    <p className="text-sm text-gray-400">{med.dosage} • {med.time}</p>
                                                </div>
                                            </div>
                                            {med.status === 'Taken' ? (
                                                <span className="text-emerald-500 text-sm font-medium">Taken</span>
                                            ) : (
                                                <Button size="sm" variant={med.status === 'Pending' ? 'primary' : 'outline'} onClick={() => handleMarkTaken(i)}>
                                                    Take
                                                </Button>
                                            )}
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Upcoming Checkups */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-blue-400" />
                                Upcoming Checkups
                            </h2>
                            <div className="space-y-4">
                                {upcomingCheckups.map((checkup, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                                        <div>
                                            <h3 className="font-bold">{checkup.type}</h3>
                                            <p className="text-sm text-gray-400">{checkup.doctor}</p>
                                            <p className="text-xs text-primary mt-1">{checkup.date}</p>
                                        </div>
                                        <Button variant="outline" size="sm">Reschedule</Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForecastingPage;
