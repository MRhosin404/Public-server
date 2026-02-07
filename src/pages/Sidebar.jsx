import { useEffect, useState } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/sidebar.css";

export default function Sidebar({ width = 300, children }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onResize = () => setOpen(window.innerWidth >= 800);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    return (
        <aside className={`sidebar ${open ? "open" : "close"}`}>
            <button
                className={`sidebar-toggle bi ${open ? "bi-chevron-left" : "bi-chevron-right"
                    }`}
                onClick={() => setOpen(!open)}
            />

            <div
                className="sidebar-content"
                style={{ display: open ? "block" : "none" }}
            >
                {children}
            </div>
        </aside>
    );
}