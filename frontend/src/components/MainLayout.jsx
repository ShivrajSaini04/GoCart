import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import AnnouncementBar from "../components/AnnouncementBar";
import Footer from "../components/Footer";
import ErrorBoundary from "./ErrorBoundary";

function MainLayout() {
    return (
        <>
            <AnnouncementBar />
            <ErrorBoundary>
                <Navbar />
            </ErrorBoundary>
            <Outlet />
            <Footer />
        </>
    );
}

export default MainLayout;