import { useState, useEffect } from "react";
import { Search, Filter, MapPin, Loader2 } from "lucide-react";
import DoctorCard from "../components/DoctorCard";
import Map from "../components/Map";
import Button from "../components/ui/Button";
import BookingModal from "../components/BookingModal";
import { useGeolocation } from "../hooks/useGeolocation";
import { doctors as ALL_DOCTORS } from "../data/doctors";

// Symptom to Specialty Mapping
const SYMPTOM_MAP = {
    "headache": "Neurologist",
    "migraine": "Neurologist",
    "fever": "General Physician",
    "cold": "General Physician",
    "cough": "General Physician",
    "chest pain": "Cardiologist",
    "heart": "Cardiologist",
    "skin": "Dermatologist",
    "rash": "Dermatologist",
    "acne": "Dermatologist",
    "child": "Pediatrician",
    "baby": "Pediatrician",
    "tooth": "Dentist",
    "eye": "Ophthalmologist",
    "bone": "Orthopedic",
    "joint": "Orthopedic",
};

const DoctorsPage = () => {
    const { location, loading: locationLoading, error: locationError } = useGeolocation();
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("nearby_all");
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [bookingDoctor, setBookingDoctor] = useState(null);

    // Generate doctors with distance info; fallback when location unavailable
    useEffect(() => {
        // Load registered doctors from localStorage
        const registeredDoctors = JSON.parse(localStorage.getItem('registeredDoctors') || '[]');
        const combinedDoctors = [...registeredDoctors, ...ALL_DOCTORS];

        if (location) {
            const locatedDoctors = combinedDoctors.map((doc) => {
                const dist = Math.sqrt(
                    Math.pow(doc.location[0] - location.lat, 2) +
                    Math.pow(doc.location[1] - location.lng, 2)
                ) * 111.32; // approx km
                return {
                    ...doc,
                    distance: `${dist.toFixed(1)} km`,
                    distValue: dist,
                    symptoms: [],
                };
            });
            setDoctors(locatedDoctors);
        } else {
            const fallbackDoctors = combinedDoctors.map((doc) => ({
                ...doc,
                distance: "N/A",
                distValue: Infinity,
                symptoms: [],
            }));
            setDoctors(fallbackDoctors);
        }
    }, [location]);

    // Filter based on search query, symptom mapping, and distance (via sortBy)
    const filteredDoctors = doctors.filter((doc) => {
        // Distance Filter from sortBy
        if (sortBy.startsWith("nearby_")) {
            const distLimit = sortBy.split("_")[1];
            if (distLimit !== "all") {
                const maxDist = parseInt(distLimit);
                if (doc.distValue > maxDist) return false;
            }
        }

        const query = searchQuery.toLowerCase();
        if (
            doc.name.toLowerCase().includes(query) ||
            doc.specialty.toLowerCase().includes(query) ||
            doc.city?.toLowerCase().includes(query)
        ) {
            return true;
        }
        const mappedSpecialty = Object.entries(SYMPTOM_MAP).find(([symptom]) =>
            query.includes(symptom)
        )?.[1];
        if (mappedSpecialty && doc.specialty === mappedSpecialty) {
            return true;
        }
        return false;
    });

    // Sorting logic
    const sortedDoctors = [...filteredDoctors].sort((a, b) => {
        if (sortBy.startsWith("nearby_")) {
            return (a.distValue || 0) - (b.distValue || 0);
        }
        switch (sortBy) {
            case "rating":
                return parseFloat(b.rating) - parseFloat(a.rating);
            case "experience":
                return parseInt(b.experience) - parseInt(a.experience);
            case "fees":
                return parseInt(a.fee.replace('$', '')) - parseInt(b.fee.replace('$', ''));
            default:
                return 0;
        }
    });

    const handleBookClick = (doctor) => {
        setBookingDoctor(doctor);
        setIsBookingModalOpen(true);
    };

    const handleBookingConfirm = (appointmentData) => {
        const existing = JSON.parse(localStorage.getItem('appointments') || '[]');
        localStorage.setItem('appointments', JSON.stringify([...existing, appointmentData]));
        console.log("Booking confirmed:", appointmentData);
        alert("Appointment Booked Successfully!");
    };

    if (locationLoading) {
        return (
            <div className="h-screen flex items-center justify-center pt-16">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-gray-400">Locating you...</p>
                </div>
            </div>
        );
    }

    // Removed blocking error screen to allow access even if location fails


    return (
        <div className="pt-20 pb-8 h-screen flex flex-col overflow-hidden">
            <div className="container mx-auto px-4 flex-1 flex flex-col min-h-0">
                {locationError && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {locationError}. Showing all doctors.
                    </div>
                )}
                {/* Search Bar */}
                <div className="flex gap-4 mb-6 shrink-0">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Type a symptom, doctor name, or city..."
                            className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-white focus:outline-none focus:border-primary/50 transition-colors"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                    >
                        <option value="nearby_all" className="text-black">Nearby (All)</option>
                        <option value="nearby_10" className="text-black">Nearby (10 km)</option>
                        <option value="nearby_20" className="text-black">Nearby (20 km)</option>
                        <option value="nearby_100" className="text-black">Nearby (100 km)</option>
                        <option value="rating" className="text-black">Rating</option>
                        <option value="experience" className="text-black">Experience</option>
                        <option value="fees" className="text-black">Fees</option>
                    </select>
                </div>

                {/* Content Grid */}
                <div className="flex-1 grid md:grid-cols-12 gap-6 min-h-0 overflow-hidden">
                    {/* List View */}
                    <div className="md:col-span-6 h-full overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                        <h2 className="text-xl font-bold mb-4 sticky top-0 bg-[#0a0a0a] z-10 py-2">
                            Doctors Nearby {searchQuery && `for "${searchQuery}"`} ({sortedDoctors.length})
                        </h2>
                        {sortedDoctors.length === 0 ? (
                            <p className="text-gray-400">No doctors found matching your criteria nearby.</p>
                        ) : (
                            sortedDoctors.map((doctor) => (
                                <DoctorCard
                                    key={doctor.id}
                                    doctor={doctor}
                                    onSelect={setSelectedDoctor}
                                    onBook={() => handleBookClick(doctor)}
                                />
                            ))
                        )}
                    </div>

                    {/* Map View */}
                    <div className="md:col-span-6 h-full relative rounded-xl overflow-hidden">
                        <Map
                            doctors={filteredDoctors}
                            selectedDoctor={selectedDoctor}
                            onSelect={setSelectedDoctor}
                            userLocation={location}
                        />
                    </div>
                </div>
            </div>

            <BookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                doctor={bookingDoctor}
                onConfirm={handleBookingConfirm}
            />
        </div>
    );
};

export default DoctorsPage;
