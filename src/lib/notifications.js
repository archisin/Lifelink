export const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
        console.log("This browser does not support desktop notification");
        return false;
    }

    if (Notification.permission === "granted") {
        return true;
    }

    if (Notification.permission !== "denied") {
        const permission = await Notification.requestPermission();
        return permission === "granted";
    }

    return false;
};

export const sendNotification = (title, body) => {
    if (Notification.permission === "granted") {
        new Notification(title, {
            body,
            icon: "/vite.svg", // Replace with app icon
        });
    }
};

export const sendEmailSimulation = (email, medicine) => {
    // Simulate email sending
    console.log(`Sending email to ${email}: Time to take ${medicine}`);
    // In a real app, this would call a backend API
};
