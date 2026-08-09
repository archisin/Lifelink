import { useState, useEffect } from "react";
import { Droplets, Phone, MapPin, Clock, Search, Navigation } from "lucide-react";
import Button from "../components/ui/Button";
import { useGeolocation } from "../hooks/useGeolocation";
import { motion, AnimatePresence } from "framer-motion";
import Map from "../components/Map";
import { initialBloodBanks } from "../data/bloodBanks";

const StockIndicator = ({ type, count }) => {
    const getStatus = (c) => {
        if (c < 10) return { color: "bg-red-500 text-red-100 animate-pulse", label: "Critical" };
        if (c < 30) return { color: "bg-orange-500 text-orange-100", label: "Low" };
        if (c < 70) return { color: "bg-yellow-500 text-yellow-100", label: "Medium" };
        return { color: "bg-emerald-500 text-emerald-100", label: "High" };
    };

    const status = getStatus(count);

    return (
        <div className="flex flex-col items-center p-2 rounded-lg bg-white/5 border border-white/10">
            <span className="text-lg font-bold text-white">{type}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 ${status.color}`}>
                {count} Units
            </span>
        </div>
    );
};

const RequestModal = ({ isOpen, onClose, bankName }) => {
    const [patientName, setPatientName] = useState('');
    const [bloodType, setBloodType] = useState('');
    const [contact, setContact] = useState('');
    const [location, setLocation] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const newRequest = {
            id: Date.now(),
            bankName, // Optional: target a specific bank or broadcast
            patientName,
            bloodType,
            contact,
            location,
            status: 'Pending',
            date: new Date().toISOString()
        };

        const existingRequests = JSON.parse(localStorage.getItem('bloodRequests') || '[]');
        localStorage.setItem('bloodRequests', JSON.stringify([...existingRequests, newRequest]));

        alert('Blood request submitted successfully!');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 w-full max-w-md"
            >
                <h2 className="text-2xl font-bold mb-4">Request Blood</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Patient Name"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-red-500"
                        required
                    />
                    <select
                        value={bloodType}
                        onChange={(e) => setBloodType(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-red-500"
                        required
                    >
                        <option value="">Select Blood Type</option>
                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                    <input
                        type="tel"
                        placeholder="Contact Number"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-red-500"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Hospital / Location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-red-500"
                        required
                    />
                    <div className="flex gap-3 mt-6">
                        <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
                        <Button type="submit" className="flex-1 bg-red-600 hover:bg-red-700">Submit Request</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

const BloodBankPage = () => {
    const { location: userLocation } = useGeolocation();
    const [banks, setBanks] = useState([]);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [selectedBank, setSelectedBank] = useState(null);

    useEffect(() => {
        // Load registered banks
        let storedBanks = JSON.parse(localStorage.getItem('registeredBloodBanks') || '[]');

        // Seed data if empty
        if (storedBanks.length === 0) {
            storedBanks = initialBloodBanks;
            localStorage.setItem('registeredBloodBanks', JSON.stringify(initialBloodBanks));
        }

        // Calculate distances if user location is available
        const banksWithDistance = storedBanks.map(bank => {
            let distance = null;
            if (userLocation && bank.location) {
                distance = calculateDistance(
                    userLocation.lat,
                    userLocation.lng,
                    bank.location[0],
                    bank.location[1]
                );
            }
            return { ...bank, distance };
        });

        // Sort by distance if available
        if (userLocation) {
            banksWithDistance.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
        }

        setBanks(banksWithDistance);
    }, [userLocation]);

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Radius of the earth in km
        const dLat = deg2rad(lat2 - lat1);
        const dLon = deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return d;
    };

    const deg2rad = (deg) => {
        return deg * (Math.PI / 180);
    };

    const handleRequestClick = (bank) => {
        setSelectedBank(bank?.name);
        setIsRequestModalOpen(true);
    };

    // Prepare data for Map component
    const mapData = banks.map(bank => ({
        ...bank,
        specialty: "Blood Bank", // Map component expects a specialty
        location: bank.location || [0, 0]
    }));

    return (
        <div className="pt-20 pb-8 h-screen flex flex-col overflow-hidden">
            <div className="container mx-auto px-4 flex-1 flex flex-col min-h-0">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-red-500/20 text-red-500">
                            <Droplets className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">Blood Bank Availability</h1>
                            <p className="text-gray-400">Real-time stock levels at nearby centers</p>
                            {!userLocation && (
                                <button
                                    onClick={() => window.location.reload()}
                                    className="text-xs text-red-400 hover:text-red-300 underline mt-1"
                                >
                                    Location not detected? Retry
                                </button>
                            )}
                        </div>
                    </div>
                    <Button onClick={() => handleRequestClick(null)} className="bg-red-600 hover:bg-red-700">
                        General Blood Request
                    </Button>
                </div>

                <div className="flex-1 grid md:grid-cols-12 gap-6 min-h-0 overflow-hidden">
                    {/* List View */}
                    <div className="md:col-span-6 h-full overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                        {banks.map((bank) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                key={bank.id}
                                className={`p-6 rounded-2xl bg-white/5 border transition-all ${selectedBank === bank.name ? 'border-red-500 bg-red-500/5' : 'border-white/10 hover:border-red-500/30'
                                    }`}
                                onClick={() => setSelectedBank(bank.name)}
                            >
                                <div className="flex flex-col md:flex-row justify-between md:items-start gap-6 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-2">{bank.name}</h2>
                                        <div className="flex flex-wrap gap-4 text-gray-400 text-sm">
                                            {typeof bank.distance === 'number' && (
                                                <div className="flex items-center gap-1 text-red-400">
                                                    <Navigation className="w-4 h-4" />
                                                    <span>{bank.distance.toFixed(1)} km away</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                <span>{bank.city || 'Unknown City'}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Phone className="w-4 h-4" />
                                                <span>{bank.phone || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button variant="outline">Get Directions</Button>
                                        <Button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRequestClick(bank);
                                            }}
                                            className="bg-red-500/10 text-red-500 hover:bg-red-500/20"
                                        >
                                            Request
                                        </Button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                                    {Object.entries(bank.stock || {}).map(([type, count]) => (
                                        <StockIndicator key={type} type={type} count={count} />
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Map View */}
                    <div className="md:col-span-6 h-full relative rounded-xl overflow-hidden">
                        <Map
                            doctors={mapData}
                            selectedDoctor={mapData.find(b => b.name === selectedBank)}
                            onSelect={(bank) => setSelectedBank(bank.name)}
                            userLocation={userLocation}
                        />
                    </div>
                </div>
            </div>

            <RequestModal
                isOpen={isRequestModalOpen}
                onClose={() => setIsRequestModalOpen(false)}
                bankName={selectedBank}
            />
        </div>
    );
};

export default BloodBankPage;
