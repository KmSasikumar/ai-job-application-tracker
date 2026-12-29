import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { calm } from "./lib/motion.js";
import "./index.css";

// Scroll reveals start hidden only when they can actually run.
if ("IntersectionObserver" in window && !calm) document.documentElement.classList.add("js");

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
