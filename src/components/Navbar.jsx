import { Activity, Search, Droplets, LineChart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Button from "./ui/Button";

const Navbar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    // Check for logged in user on mount and when localStorage changes
    useEffect(() => {
        const checkUser = () => {
            const userData = localStorage.getItem('user');
            if (userData) {
                setUser(JSON.parse(userData));
            } else {
                setUser(null);
            }
        };

        checkUser();

        // Listen for storage events (login/logout from other tabs)
        window.addEventListener('storage', checkUser);
        // Custom event for same-tab login updates
        window.addEventListener('userLogin', checkUser);

        return () => {
            window.removeEventListener('storage', checkUser);
            window.removeEventListener('userLogin', checkUser);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/');
        window.dispatchEvent(new Event('userLogin')); // Notify other components
    };

    const navItems = [
        { name: "Find Doctors", path: "/doctors", icon: Search },
        { name: "Blood Bank", path: "/blood-bank", icon: Droplets },
        { name: "Forecasting", path: "/forecasting", icon: LineChart },
        { name: "My Appointments", path: "/my-appointments", icon: Activity },
    ];

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-dark/80 backdrop-blur-lg">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
                    <Activity className="w-8 h-8" />
                    <span>Lifelink</span>
                </Link>

                <div className="hidden md:flex items-center gap-8">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.path}
                            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
                        >
                            <item.icon className="w-4 h-4" />
                            <span>{item.name}</span>
                        </Link>
                    ))}
                    {/* Demo Links */}
                    <Link to="/doctor-dashboard" className="text-xs text-gray-500 hover:text-primary">
                        Dr. Dash
                    </Link>
                    <Link to="/blood-bank-dashboard" className="text-xs text-gray-500 hover:text-primary">
                        BB Admin
                    </Link>
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-300">
                                Hi, <span className="text-primary font-semibold">{user.name}</span>
                            </span>
                            <Button variant="ghost" size="sm" onClick={handleLogout}>
                                Logout
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login">
                                <Button variant="ghost" size="sm">
                                    Log In
                                </Button>
                            </Link>
                            <Link to="/login">
                                <Button size="sm">Get Started</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
