import { useState, useRef } from "react";
import { Upload, Scan, FileText, AlertCircle } from "lucide-react";
import Button from "./ui/Button";
import { motion, AnimatePresence } from "framer-motion";
import { analyzePrescription } from "../lib/gemini-ai";

const PrescriptionUpload = ({ onScanComplete }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [statusText, setStatusText] = useState("");
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            processImage(file);
        }
    };

    const processImage = async (file) => {
        setIsScanning(true);
        setStatusText("Analyzing with MiniCPM-V 4B...");
        setError(null);

        try {
            const data = await analyzePrescription(file);
            console.log("MiniCPM-V 4B Analysis Result:", data);

            if (data.error) {
                throw new Error(data.error);
            }

            onScanComplete(data);
            setIsScanning(false);
        } catch (err) {
            console.error("Analysis Error:", err);
            setError(err.message || "Failed to analyze prescription. Please try again.");
            setIsScanning(false);
        }
    };

    return (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center relative overflow-hidden group">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
            />

            <AnimatePresence mode="wait">
                {!isScanning ? (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center"
                    >
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Scan Prescription</h3>
                        <p className="text-gray-400 mb-6 max-w-xs">
                            Upload a photo. Our AI will extract patient details and medications.
                        </p>
                        <Button onClick={() => fileInputRef.current?.click()}>
                            <Scan className="w-4 h-4 mr-2" />
                            Upload & Scan
                        </Button>

                        {error && (
                            <div className="mt-4 p-3 bg-red-500/20 text-red-200 rounded-lg text-sm flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        key="scanning"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center py-8"
                    >
                        <div className="relative w-20 h-20 mb-6">
                            <motion.div
                                className="absolute inset-0 border-4 border-primary/30 rounded-full"
                            />
                            <motion.div
                                className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <FileText className="w-8 h-8 text-primary" />
                            </div>
                        </div>
                        <h3 className="text-xl font-bold mb-2">AI Analysis in Progress</h3>
                        <p className="text-gray-400">{statusText}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PrescriptionUpload;
