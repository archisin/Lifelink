import { useState, useEffect } from "react";


export const useGeolocation = () => {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const getLocation = () => {
        setLoading(true);
        setError(null);

        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser");
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setLoading(false);
            },
            (error) => {
                let msg = "Unable to retrieve your location";
                if (error.code === 1) msg = "Location permission denied";
                if (error.code === 2) msg = "Location unavailable";
                if (error.code === 3) msg = "Location request timed out";

                setError(msg);
                setLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    useEffect(() => {
        getLocation();
    }, []);

    return { location, error, loading, retry: getLocation };
};
