import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplets, Plus, Minus, LogOut, Users, Clock, CheckCircle, XCircle } from 'lucide-react';
import Button from '../components/ui/Button';

const BloodBankDashboard = () => {
    const navigate = useNavigate();
    const [bankDetails, setBankDetails] = useState(null);
    const [stock, setStock] = useState({
        "A+": 0, "A-": 0, "B+": 0, "B-": 0,
        "O+": 0, "O-": 0, "AB+": 0, "AB-": 0
    });
    const [requests, setRequests] = useState([]);
    const [activeTab, setActiveTab] = useState('stock'); // 'stock' or 'requests'

    useEffect(() => {
        const storedBank = JSON.parse(localStorage.getItem('currentBloodBank'));
        if (storedBank) {
            setBankDetails(storedBank);
            if (storedBank.stock) setStock(storedBank.stock);
        }

        // Load requests
        const allRequests = JSON.parse(localStorage.getItem('bloodRequests') || '[]');
        // Filter requests for this bank (if we had bank IDs in requests, for now show all or filter by city maybe?)
        // For prototype, let's show all requests that match the bank's city or are unassigned
        setRequests(allRequests);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('isBloodBankLoggedIn');
        localStorage.removeItem('currentBloodBank');
        navigate('/blood-bank-login');
    };

    const updateStock = (type, change) => {
        const newStock = { ...stock, [type]: Math.max(0, stock[type] + change) };
        setStock(newStock);

        // Update in current bank object
        const updatedBank = { ...bankDetails, stock: newStock };
        setBankDetails(updatedBank);
        localStorage.setItem('currentBloodBank', JSON.stringify(updatedBank));

        // Update in registered banks list
        const registeredBanks = JSON.parse(localStorage.getItem('registeredBloodBanks') || '[]');
        const updatedBanks = registeredBanks.map(b => b.id === updatedBank.id ? updatedBank : b);
        localStorage.setItem('registeredBloodBanks', JSON.stringify(updatedBanks));
    };

    const handleRequestStatus = (id, newStatus) => {
        const updatedRequests = requests.map(req =>
            req.id === id ? { ...req, status: newStatus } : req
        );
        setRequests(updatedRequests);
        localStorage.setItem('bloodRequests', JSON.stringify(updatedRequests));
    };

    const getStatus = (count) => {
        if (count < 10) return { label: "Critical", color: "bg-red-500", text: "text-red-500", bg: "bg-red-500/20" };
        if (count < 30) return { label: "Low", color: "bg-orange-500", text: "text-orange-500", bg: "bg-orange-500/20" };
        if (count < 70) return { label: "Medium", color: "bg-yellow-500", text: "text-yellow-500", bg: "bg-yellow-500/20" };
        return { label: "High", color: "bg-emerald-500", text: "text-emerald-500", bg: "bg-emerald-500/20" };
    };

    return (
        <div className="pt-24 pb-12 min-h-screen">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-red-500/20 text-red-500">
                            <Droplets className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">Blood Bank Dashboard</h1>
                            <p className="text-gray-400">{bankDetails?.name || 'Loading...'}</p>
                        </div>
                    </div>
                    <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
                        <LogOut className="w-4 h-4" /> Logout
                    </Button>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('stock')}
                        className={`pb-4 px-4 text-sm font-medium transition-colors relative ${activeTab === 'stock' ? 'text-red-500' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Manage Stock
                        {activeTab === 'stock' && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-500 rounded-t-full" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('requests')}
                        className={`pb-4 px-4 text-sm font-medium transition-colors relative ${activeTab === 'requests' ? 'text-red-500' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Blood Requests
                        {activeTab === 'requests' && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-500 rounded-t-full" />
                        )}
                    </button>
                </div>

                {activeTab === 'stock' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Object.entries(stock).map(([type, count]) => {
                            const status = getStatus(count);
                            return (
                                <div key={type} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-2xl font-bold text-white">{type}</span>
                                        <span className={`text-sm px-2 py-1 rounded-full ${status.bg} ${status.text}`}>
                                            {count} Units
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2">
                                        <button
                                            onClick={() => updateStock(type, -1)}
                                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                            disabled={count === 0}
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <div className="h-2 flex-1 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-500 ${status.color}`}
                                                style={{ width: `${Math.min(100, count)}%` }}
                                            />
                                        </div>
                                        <button
                                            onClick={() => updateStock(type, 1)}
                                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <p className={`text-xs mt-2 text-right ${status.text}`}>
                                        {status.label} Stock
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p>No blood requests found.</p>
                            </div>
                        ) : (
                            requests.map((req) => (
                                <div key={req.id} className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row justify-between gap-6">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-xl font-bold text-red-500">{req.bloodType}</span>
                                            <span className="text-white font-semibold">{req.patientName}</span>
                                            <span className={`text-xs px-2 py-1 rounded-full ${req.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-500' :
                                                    req.status === 'Fulfilled' ? 'bg-green-500/20 text-green-500' :
                                                        'bg-red-500/20 text-red-500'
                                                }`}>
                                                {req.status}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-400 space-y-1">
                                            <p>Contact: {req.contact}</p>
                                            <p>Location: {req.location}</p>
                                            <p className="flex items-center gap-2">
                                                <Clock className="w-3 h-3" /> Requested: {new Date(req.date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    {req.status === 'Pending' && (
                                        <div className="flex items-center gap-3">
                                            <Button
                                                onClick={() => handleRequestStatus(req.id, 'Rejected')}
                                                className="bg-red-500/10 text-red-500 hover:bg-red-500/20"
                                            >
                                                <XCircle className="w-4 h-4 mr-2" /> Reject
                                            </Button>
                                            <Button
                                                onClick={() => handleRequestStatus(req.id, 'Fulfilled')}
                                                className="bg-green-500 hover:bg-green-600"
                                            >
                                                <CheckCircle className="w-4 h-4 mr-2" /> Fulfill
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BloodBankDashboard;
