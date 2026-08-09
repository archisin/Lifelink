import { MapPin, Star, Calendar } from "lucide-react";
import Button from "./ui/Button";

const DoctorCard = ({ doctor, onSelect, onBook }) => {
    return (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 transition-all group">
            <div className="flex gap-4">
                <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-20 h-20 rounded-lg object-cover"
                />
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">
                                {doctor.name}
                            </h3>
                            <p className="text-sm text-primary">{doctor.specialty}</p>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-400 text-sm">
                            <Star className="w-4 h-4 fill-current" />
                            <span>{doctor.rating}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>{doctor.distance} away</span>
                    </div>

                    <div className="mt-4 flex gap-2">
                        <Button size="sm" className="flex-1" onClick={onBook}>
                            Book Now
                        </Button>
                        <Button variant="outline" size="sm" className="px-2">
                            <Calendar className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorCard;
