import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Star, User } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';

const PatientAppointmentsPage = () => {
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        const storedAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        setAppointments(storedAppointments);
    }, []);

    const handleRate = (appointmentId, rating) => {
        const updatedAppointments = appointments.map(apt => {
            if (apt.id === appointmentId) {
                return { ...apt, rating };
            }
            return apt;
        });
        setAppointments(updatedAppointments);
        localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
        alert(`You rated the doctor ${rating} stars!`);
    };

    return (
        <div className="pt-24 pb-12 container mx-auto px-4 min-h-screen">
            <h1 className="text-3xl font-bold mb-8">My Appointments</h1>

            <div className="grid gap-6 max-w-3xl mx-auto">
                {appointments.length === 0 ? (
                    <div className="text-center p-12 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-gray-400 text-lg">No appointments found.</p>
                        <p className="text-sm text-gray-500 mt-2">Book an appointment with a doctor to see it here.</p>
                    </div>
                ) : (
                    appointments.map((apt, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/30 transition-colors"
                        >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <User className="w-5 h-5 text-primary" />
                                        <h3 className="text-xl font-bold">{apt.doctorName || "Dr. Unknown"}</h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${apt.status === 'Completed' ? 'border-green-500 text-green-500' :
                                                apt.status === 'Cancelled' ? 'border-red-500 text-red-500' :
                                                    'border-yellow-500 text-yellow-500'
                                            }`}>
                                            {apt.status || 'Upcoming'}
                                        </span>
                                    </div>
                                    <p className="text-gray-400 text-sm mb-4">{apt.specialty}</p>

                                    <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4 text-gray-500" />
                                            {apt.date}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4 text-gray-500" />
                                            {apt.time}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end justify-center gap-2">
                                    {apt.status === 'Completed' ? (
                                        apt.rating ? (
                                            <div className="flex items-center gap-1 text-yellow-500">
                                                <span className="font-bold">You Rated: {apt.rating}</span>
                                                <Star className="w-4 h-4 fill-current" />
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-end gap-2">
                                                <span className="text-sm text-gray-400">Rate your experience:</span>
                                                <div className="flex gap-1">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <button
                                                            key={star}
                                                            onClick={() => handleRate(apt.id, star)}
                                                            className="hover:scale-110 transition-transform"
                                                        >
                                                            <Star className="w-6 h-6 text-yellow-500 hover:fill-current" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <Button variant="outline" size="sm" disabled>
                                            {apt.status === 'Cancelled' ? 'Cancelled' : 'Rate after completion'}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PatientAppointmentsPage;
