import { motion } from "framer-motion";
import { Search, Droplets, LineChart, ArrowRight, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const LandingPage = () => {
    const features = [
        {
            title: "Find Doctors Nearby",
            description: "Locate specialists based on your symptoms with real-time availability.",
            icon: Search,
            color: "text-blue-400",
            bg: "bg-blue-400/10",
            link: "/doctors",
        },
        {
            title: "Real-time Blood Bank",
            description: "Check blood availability in nearby banks instantly during emergencies.",
            icon: Droplets,
            color: "text-red-400",
            bg: "bg-red-400/10",
            link: "/blood-bank",
        },
        {
            title: "Medication Forecasting",
            description: "AI-powered health predictions and medication schedules based on your checkups.",
            icon: LineChart,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
            link: "/forecasting",
        },
    ];

    return (
        <div className="pt-16">
            {/* Hero Section */}
            <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-dark to-dark z-0" />

                <div className="container mx-auto px-4 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-sm text-gray-300">Live Health Monitoring System</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-blue-200">
                            Your Health, <br />
                            <span className="text-primary">Connected.</span>
                        </h1>

                        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
                            Lifelink bridges the gap between you and healthcare. Find doctors, check blood availability, and forecast your health needs in real-time.
                        </p>

                        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                            <Button size="lg" className="group">
                                Find a Doctor
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                            <Button variant="outline" size="lg">
                                Learn More
                            </Button>
                        </div>
                    </motion.div>
                </div>

                {/* Abstract Background Elements */}
                <div className="absolute top-1/4 left-10 w-72 h-72 bg-primary/30 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] animate-pulse delay-1000" />
            </section>

            {/* Features Section */}
            <section className="py-20 bg-dark-lighter/50">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.2 }}
                                viewport={{ once: true }}
                                className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors group"
                            >
                                <div className={`w-14 h-14 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                    <feature.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                                <p className="text-gray-400 mb-6">{feature.description}</p>
                                <Link to={feature.link} className="inline-flex items-center text-primary hover:text-primary/80">
                                    Explore <ArrowRight className="w-4 h-4 ml-2" />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
