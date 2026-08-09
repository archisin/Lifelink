import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stethoscope, Lock, Mail, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';

const DoctorLoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Sign Up States
    const [name, setName] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [hospital, setHospital] = useState('');
    const [city, setCity] = useState('');
    const [fee, setFee] = useState('');
    const [experience, setExperience] = useState('');
    const [locationCoords, setLocationCoords] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [locationMode, setLocationMode] = useState('manual'); // 'manual' or 'detect'

    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        // 1. Check Hardcoded Demo Credentials
        if (email === 'doctor@lifelink.com' && password === 'password') {
            localStorage.setItem('isDoctorLoggedIn', 'true');
            navigate('/doctor-dashboard');
            return;
        }

        // 2. Check Registered Doctors
        const registeredDoctors = JSON.parse(localStorage.getItem('registeredDoctors') || '[]');
        const doctor = registeredDoctors.find(d => d.email === email && d.password === password);

        if (doctor) {
            localStorage.setItem('isDoctorLoggedIn', 'true');
            localStorage.setItem('currentDoctor', JSON.stringify(doctor)); // Save current doctor info
            navigate('/doctor-dashboard');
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
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');

        if (!name || !email || !password || !specialty || !fee) {
            setError('Please fill in all required fields.');
            return;
        }

        let finalCoords = locationCoords;

        // If manual mode or no coords detected yet, try to geocode the city
        if (locationMode === 'manual' || !finalCoords) {
            if (!city) {
                setError("Please enter your city.");
                return;
            }
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
                const data = await response.json();
                if (data && data.length > 0) {
                    finalCoords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                } else {
                    setError("Could not find location for this city. Please check spelling or try 'Detect Location'.");
                    return;
                }
            } catch (err) {
                console.error("Geocoding error:", err);
                setError("Error verifying location. Please try again.");
                return;
            }
        }

        const newDoctor = {
            id: Date.now(),
            name,
            email,
            password,
            specialty,
            hospital: hospital || 'Private Clinic',
            city: city || "Detected Location",
            fee: `$${fee}`,
            experience: `${experience} years`,
            rating: "New",
            image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300&h=300",
            location: finalCoords,
            availability: "Available Today"
        };

        // Save to localStorage
        const existingDoctors = JSON.parse(localStorage.getItem('registeredDoctors') || '[]');
        localStorage.setItem('registeredDoctors', JSON.stringify([...existingDoctors, newDoctor]));

        // Auto-login
        localStorage.setItem('isDoctorLoggedIn', 'true');
        localStorage.setItem('currentDoctor', JSON.stringify(newDoctor));

        alert('Doctor Registered Successfully!');
        navigate('/doctor-dashboard');
    };

    return (
        <div className="min-h-screen flex items-center justify-center pt-20 px-4 pb-10">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Stethoscope className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Doctor Portal</h1>
                    <p className="text-gray-400">
                        {isLogin ? 'Sign in to access your dashboard' : 'Join Lifelink as a Doctor'}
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
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                                    placeholder="doctor@lifelink.com"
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
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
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

                        <Button className="w-full py-3 flex items-center justify-center gap-2">
                            Sign In <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleSignUp} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Specialty"
                                value={specialty}
                                onChange={(e) => setSpecialty(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                                required
                            />
                        </div>
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                            required
                        />

                        {/* Location Selection */}
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Location</label>
                            <div className="flex gap-2 mb-2">
                                <button
                                    type="button"
                                    onClick={() => setLocationMode('manual')}
                                    className={`flex-1 py-2 rounded-lg text-sm transition-colors ${locationMode === 'manual' ? 'bg-primary text-black font-bold' : 'bg-white/5 text-gray-400'}`}
                                >
                                    Type Manually
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLocationMode('detect');
                                        detectLocation();
                                    }}
                                    className={`flex-1 py-2 rounded-lg text-sm transition-colors ${locationMode === 'detect' ? 'bg-primary text-black font-bold' : 'bg-white/5 text-gray-400'}`}
                                >
                                    {isLocating ? 'Locating...' : 'Detect Location'}
                                </button>
                            </div>

                            {locationMode === 'manual' ? (
                                <input
                                    type="text"
                                    placeholder="City (e.g., Mumbai, Delhi)"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                                    required
                                />
                            ) : (
                                <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/50 text-green-200 text-sm text-center">
                                    {locationCoords ? `Location Detected: ${locationCoords[0].toFixed(4)}, ${locationCoords[1].toFixed(4)}` : "Click 'Detect Location'"}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="number"
                                placeholder="Fee ($)"
                                value={fee}
                                onChange={(e) => setFee(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Hospital (Optional)"
                                value={hospital}
                                onChange={(e) => setHospital(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                            />
                        </div>
                        <input
                            type="number"
                            placeholder="Experience (Years)"
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary"
                        />

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <Button className="w-full py-3 flex items-center justify-center gap-2">
                            Register & Login <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm text-primary hover:underline"
                    >
                        {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                    </button>
                </div>

                {isLogin && (
                    <div className="mt-6 text-center text-sm text-gray-500">
                        <p>Demo Credentials:</p>
                        <p className="font-mono text-primary">doctor@lifelink.com / password</p>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default DoctorLoginPage;
