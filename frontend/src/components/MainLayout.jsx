import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import AnnouncementBar from "../components/AnnouncementBar";
import Footer from "../components/Footer";

function MainLayout() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <Outlet />
            <Footer />
        </>
    );
}

export default MainLayout;