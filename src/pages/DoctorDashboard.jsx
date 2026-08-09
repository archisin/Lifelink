import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, CheckCircle, XCircle, Calendar, Clock, LogOut } from 'lucide-react';
import Button from '../components/ui/Button';

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [currentDoctor, setCurrentDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        try {
            const doctorDataStr = localStorage.getItem('currentDoctor');
            if (!doctorDataStr) {
                navigate('/doctor-login');
                return;
            }
            const doctorData = JSON.parse(doctorDataStr);
            setCurrentDoctor(doctorData);

            const appointmentsStr = localStorage.getItem('appointments');
            let allAppointments = [];
            if (appointmentsStr) {
                try {
                    allAppointments = JSON.parse(appointmentsStr);
                    if (!Array.isArray(allAppointments)) allAppointments = [];
                } catch (e) {
                    console.error("Error parsing appointments:", e);
                    allAppointments = [];
                }
            }

            // Filter appointments for this doctor
            const myAppointments = allAppointments.filter(apt => apt.doctorName === doctorData.name);
            setAppointments(myAppointments);
        } catch (err) {
            console.error("Dashboard Error:", err);
            setError("Failed to load dashboard data. Please try logging in again.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    const updateStatus = (id, newStatus) => {
        try {
            const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
            const updatedAll = allAppointments.map(apt =>
                apt.id === id ? { ...apt, status: newStatus } : apt
            );
            localStorage.setItem('appointments', JSON.stringify(updatedAll));

            // Update local state
            if (currentDoctor) {
                setAppointments(updatedAll.filter(apt => apt.doctorName === currentDoctor.name));
            }
        } catch (err) {
            console.error("Error updating status:", err);
            alert("Failed to update appointment status.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('isDoctorLoggedIn');
        localStorage.removeItem('currentDoctor');
        navigate('/doctor-login');
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-white gap-4">
                <p className="text-red-500 text-xl">{error}</p>
                <Button onClick={handleLogout}>Go to Login</Button>
            </div>
        );
    }

    return (
        <div className="p-6 pt-24 container mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Doctor Dashboard</h1>
                    {currentDoctor && (
                        <p className="text-gray-400 mt-1">Welcome back, <span className="text-primary font-semibold">{currentDoctor.name}</span></p>
                    )}
                </div>
                <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
                    <LogOut className="w-4 h-4" /> Logout
                </Button>
            </div>

            {/* Profile Summary Card */}
            {currentDoctor && (
                <div className="mb-8 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap gap-6 items-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-700">
                        <img src={currentDoctor.image} alt={currentDoctor.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">{currentDoctor.name}</h2>
                        <p className="text-primary">{currentDoctor.specialty}</p>
                    </div>
                    <div className="h-10 w-px bg-white/10 hidden md:block"></div>
                    <div className="flex gap-8 text-sm text-gray-300">
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider">Hospital</p>
                            <p>{currentDoctor.hospital}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider">Location</p>
                            <p>{currentDoctor.city}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider">Rating</p>
                            <p className="text-yellow-500 font-bold">{currentDoctor.rating} ★</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid gap-6">
                <h3 className="text-xl font-bold text-white mb-2">Appointments</h3>
                {appointments.length === 0 ? (
                    <div className="p-12 rounded-2xl bg-white/5 border border-white/10 text-center">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar className="w-8 h-8 text-gray-500" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No Appointments Yet</h3>
                        <p className="text-gray-400 max-w-md mx-auto">
                            Your profile is now active and visible to patients in <strong>{currentDoctor?.city}</strong>.
                            New appointments will appear here automatically.
                        </p>
                    </div>
                ) : (
                    appointments.map((apt) => (
                        <motion.div
                            key={apt.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                        >
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <User className="w-5 h-5 text-primary" />
                                    <span className="font-bold text-lg">{apt.patientName}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${apt.status === 'Completed' ? 'border-green-500 text-green-500' :
                                        apt.status === 'Cancelled' ? 'border-red-500 text-red-500' :
                                            'border-yellow-500 text-yellow-500'
                                        }`}>
                                        {apt.status}
                                    </span>
                                </div>
                                <div className="flex gap-4 text-sm text-gray-400">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        {apt.date}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        {apt.time}
                                    </div>
                                </div>
                                <p className="text-sm text-gray-300 mt-2">Reason: {apt.reason}</p>
                            </div>

                            {apt.status === 'Upcoming' && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => updateStatus(apt.id, 'Completed')}
                                        className="p-2 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30 transition-colors"
                                        title="Mark Completed"
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => updateStatus(apt.id, 'Cancelled')}
                                        className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors"
                                        title="Cancel Appointment"
                                    >
                                        <XCircle className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
