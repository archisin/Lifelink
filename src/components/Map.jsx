import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

// Helper to Recenter Map
const RecenterMap = ({ location }) => {
    const map = useMap();
    useEffect(() => {
        if (location) {
            map.setView([location.lat, location.lng], 13);
        }
    }, [location, map]);
    return null;
};

const Map = ({ doctors, selectedDoctor, onSelect, userLocation }) => {
    const defaultCenter = [28.6139, 77.2090]; // Fallback
    const center = userLocation ? [userLocation.lat, userLocation.lng] : defaultCenter;

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 shadow-2xl relative">
            <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {userLocation && <RecenterMap location={userLocation} />}

                {/* User Location Marker */}
                {userLocation && (
                    <CircleMarker
                        center={[userLocation.lat, userLocation.lng]}
                        radius={8}
                        pathOptions={{ color: '#ffffff', fillColor: '#3b82f6', fillOpacity: 1 }}
                    >
                        <Popup>You are here</Popup>
                    </CircleMarker>
                )}

                {doctors.map((doctor) => (
                    <CircleMarker
                        key={doctor.id}
                        center={doctor.location}
                        radius={8}
                        pathOptions={{
                            color: selectedDoctor?.id === doctor.id ? '#0ea5e9' : '#10b981',
                            fillColor: selectedDoctor?.id === doctor.id ? '#0ea5e9' : '#10b981',
                            fillOpacity: 0.7,
                        }}
                        eventHandlers={{
                            click: () => onSelect(doctor),
                        }}
                    >
                        <Popup className="custom-popup">
                            <div className="text-dark">
                                <h3 className="font-bold">{doctor.name}</h3>
                                <p className="text-sm">{doctor.specialty}</p>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    );
};

export default Map;
