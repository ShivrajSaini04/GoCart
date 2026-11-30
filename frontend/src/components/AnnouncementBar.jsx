import { useState } from "react";
import { TruckElectric, X } from "lucide-react";
import "../style/navbar.css";

const AnnouncementBar = () => {
    const [isDismissed, setIsDismissed] = useState(false);

    const handleDismiss = () => {
        setIsDismissed(true);
    };

    if (isDismissed) {
        return null;
    }

    return (
        <div className="announcement-bar">
            <TruckElectric className="shipping-nav-icon" /> Free Shipping on orders above ₹999
            <span>|</span>
            7-Day Easy Returns
            <button
                type="button"
                className="announcement-dismiss"
                onClick={handleDismiss}
                aria-label="Dismiss announcement"
            >
                <X size={14} />
            </button>
        </div>
    );
};

export default AnnouncementBar;