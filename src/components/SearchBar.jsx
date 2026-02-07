// src/components/SearchBar.jsx
import React, { useState, useRef, useEffect } from "react";
import "../pages/css/SearchBar.css";

const SearchBar = ({ value, onChange, placeholder = "Search...", suggestions = [] }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [filteredSuggestions, setFilteredSuggestions] = useState([]);
    const wrapperRef = useRef(null);

    useEffect(() => {
        // Close dropdown when clicked outside
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (value.trim() === "") {
            setFilteredSuggestions([]);
            setShowDropdown(false);
            return;
        }

        const filtered = suggestions.filter(
            (item) =>
                item.title.toLowerCase().includes(value.toLowerCase())
        );
        setFilteredSuggestions(filtered.slice(0, 5)); // max 5 suggestions
        setShowDropdown(filtered.length > 0);
    }, [value, suggestions]);

    const handleSelect = (item) => {
        onChange(item.title); // set input value
        setShowDropdown(false);
        // optionally navigate to item page if needed
        if (item.url) window.location.href = item.url;
    };

    return (
        <div className="searchbar-wrapper" ref={wrapperRef} style={{ position: "relative" }}>
            <input
                type="text"
                className="searchbar form-control"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => { if (filteredSuggestions.length) setShowDropdown(true) }}
                autoComplete="off"
            />
            {showDropdown && (
                <ul className="searchbar-dropdown list-unstyled shadow rounded" style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    background: "rgb(40 47 53)",
                    zIndex: 1000,
                    maxHeight: "250px",
                    overflowY: "auto"
                }}>
                    {filteredSuggestions.map((item) => (
                        <li
                            key={item.id}
                            className="d-flex align-items-center p-2 hover-bg"
                            style={{ cursor: "pointer" }}
                            onClick={() => handleSelect(item)}
                        >
                            {item.thumbnail && (
                                <img
                                    src={item.thumbnail}
                                    alt={item.title}
                                    style={{ width: "50px", height: "50px", objectFit: "cover", marginRight: "10px", borderRadius: "4px" }}
                                />
                            )}
                            <span className="text-truncate">{item.title}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default SearchBar;
