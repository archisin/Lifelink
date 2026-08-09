import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Droplets, Lock, Mail, ArrowRight, Building2, Phone, MapPin } from 'lucide-react';
import Button from '../components/ui/Button';

const BloodBankLoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Sign Up States
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [city, setCity] = useState('');
    const [locationCoords, setLocationCoords] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [locationMode, setLocationMode] = useState('manual');

    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        // 1. Check Hardcoded Demo Credentials
        if (email === 'admin@bloodbank.com' && password === 'password') {
            localStorage.setItem('isBloodBankLoggedIn', 'true');
            navigate('/blood-bank-dashboard');
            return;
        }

        // 2. Check Registered Blood Banks
        const registeredBanks = JSON.parse(localStorage.getItem('registeredBloodBanks') || '[]');
        const bank = registeredBanks.find(b => b.email === email && b.password === password);

        if (bank) {
            localStorage.setItem('isBloodBankLoggedIn', 'true');
            localStorage.setItem('currentBloodBank', JSON.stringify(bank));
            navigate('/blood-bank-dashboard');
        } else {
            setError('Invalid credentials.');
        }
    };

    const detectLocation = () => {
        setIsLocating(true);
        setError('');
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocationCoords([position.coords.latitude, position.coords.longitude]);
                setIsLocating(false);
                alert("Location detected successfully!");
            },
            (err) => {
                console.error(err);
                let msg = "Unable to retrieve your location.";
                if (err.code === 1) msg = "Location permission denied.";
                if (err.code === 2) msg = "Location unavailable.";
                if (err.code === 3) msg = "Location request timed out.";

                setError(`${msg} Please enter city manually.`);
                setIsLocating(false);
                setLocationMode('manual');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');

        if (!name || !email || !password || !city || !phone) {
            setError('Please fill in all required fields.');
            return;
        }

        let finalCoords = locationCoords;

        // Geocode if manual city entry
        if (locationMode === 'manual' || !finalCoords) {
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
                const data = await response.json();
                if (data && data.length > 0) {
                    finalCoords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                } else {
                    setError("Could not find location for this city. Please check spelling.");
                    return;
                }
            } catch (err) {
                console.error("Geocoding error:", err);
                setError("Error verifying location. Please try again.");
                return;
            }
        }

        const newBank = {
            id: Date.now(),
            name,
            email,
            password,
            phone,
            city,
            location: finalCoords,
            stock: {
                "A+": 0, "A-": 0, "B+": 0, "B-": 0,
                "O+": 0, "O-": 0, "AB+": 0, "AB-": 0
            }
        };

        // Save to localStorage
        const existingBanks = JSON.parse(localStorage.getItem('registeredBloodBanks') || '[]');
        localStorage.setItem('registeredBloodBanks', JSON.stringify([...existingBanks, newBank]));

        // Auto-login
        localStorage.setItem('isBloodBankLoggedIn', 'true');
        localStorage.setItem('currentBloodBank', JSON.stringify(newBank));

        alert('Blood Bank Registered Successfully!');
        navigate('/blood-bank-dashboard');
    };

    return (
        <div className="min-h-screen flex items-center justify-center pt-20 px-4 pb-10">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Droplets className="w-8 h-8 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Blood Bank Admin</h1>
                    <p className="text-gray-400">
                        {isLogin ? 'Sign in to manage stock & requests' : 'Register your Blood Bank'}
                    </p>
                </div>

                {isLogin ? (
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500 transition-colors"
                                    placeholder="admin@bloodbank.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500 transition-colors"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <Button className="w-full py-3 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700">
                            Sign In <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleSignUp} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Blood Bank / Hospital Name</label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500"
                                    placeholder="City General Hospital"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500"
                                    placeholder="admin@hospital.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500"
                                    placeholder="+1 234 567 890"
                                    required
                                />
                            </div>
                        </div>

                        {/* Location Selection */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Location</label>
                            <div className="flex gap-2 mb-2">
                                <button
                                    type="button"
                                    onClick={() => setLocationMode('manual')}
                                    className={`flex-1 py-2 rounded-lg text-sm transition-colors ${locationMode === 'manual' ? 'bg-red-600 text-white font-bold' : 'bg-white/5 text-gray-400'}`}
                                >
                                    Type Manually
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLocationMode('detect');
                                        detectLocation();
                                    }}
                                    className={`flex-1 py-2 rounded-lg text-sm transition-colors ${locationMode === 'detect' ? 'bg-red-600 text-white font-bold' : 'bg-white/5 text-gray-400'}`}
                                >
                                    {isLocating ? 'Locating...' : 'Detect Location'}
                                </button>
                            </div>

                            {locationMode === 'manual' ? (
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="text"
                                        placeholder="City (e.g., Mumbai)"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-red-500"
                                        required
                                    />
                                </div>
                            ) : (
                                <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/50 text-green-200 text-sm text-center">
                                    {locationCoords ? `Location Detected: ${locationCoords[0].toFixed(4)}, ${locationCoords[1].toFixed(4)}` : "Click 'Detect Location'"}
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <Button className="w-full py-3 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700">
                            Register & Login <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm text-red-400 hover:underline"
                    >
                        {isLogin ? "Register New Blood Bank" : "Already have an account? Sign In"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default BloodBankLoginPage;
