import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';

const LoginPage = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);

            // 1. Check Registered Users
            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
            const user = registeredUsers.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('user', JSON.stringify(user));
                window.dispatchEvent(new Event('userLogin')); // Notify Navbar
                navigate('/'); // Default landing for patients
                return;
            }

            // 2. Mock Doctor Credentials (Legacy support)
            if (email === 'sarah@lifelink.com') {
                localStorage.setItem('user', JSON.stringify({ name: 'Dr. Sarah Smith', email, role: 'doctor', id: 0 }));
                window.dispatchEvent(new Event('userLogin'));
                navigate('/doctor-dashboard');
            } else if (email === 'james@lifelink.com') {
                localStorage.setItem('user', JSON.stringify({ name: 'Dr. James Wilson', email, role: 'doctor', id: 1 }));
                window.dispatchEvent(new Event('userLogin'));
                navigate('/doctor-dashboard');
            } else {
                setError('Invalid credentials. Please try again.');
            }
        }, 1000);
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (!name || !email || !password) {
            setError('Please fill in all fields.');
            setIsLoading(false);
            return;
        }

        setTimeout(() => {
            setIsLoading(false);

            const newUser = {
                id: Date.now(),
                name,
                email,
                password,
                role: 'patient'
            };

            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

            // Check if email exists
            if (registeredUsers.some(u => u.email === email)) {
                setError('Email already registered. Please login.');
                return;
            }

            localStorage.setItem('registeredUsers', JSON.stringify([...registeredUsers, newUser]));
            localStorage.setItem('user', JSON.stringify(newUser));
            window.dispatchEvent(new Event('userLogin')); // Notify Navbar

            navigate('/');
        }, 1000);
    };

    return (
        <div className="min-h-screen pt-20 pb-12 flex items-center justify-center px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-xl">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                            <Activity className="w-8 h-8 text-primary" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="text-gray-400">
                            {isLogin ? 'Sign in to access your health dashboard' : 'Join Lifelink for better health management'}
                        </p>
                    </div>

                    <form onSubmit={isLogin ? handleLogin : handleSignUp} className="space-y-6">
                        {!isLogin && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Full Name</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                        placeholder="John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-black/20 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-300">Password</label>
                                {isLogin && (
                                    <Link to="#" className="text-sm text-primary hover:text-primary/80 transition-colors">
                                        Forgot password?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="password"
                                    required
                                    className="w-full bg-black/20 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full py-3" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    {isLogin ? 'Signing in...' : 'Creating Account...'}
                                </>
                            ) : (
                                <>
                                    {isLogin ? 'Sign In' : 'Sign Up'}
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-400">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
                        >
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
