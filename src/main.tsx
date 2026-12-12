import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAttribution } from "@/lib/attribution";
import { isSwissPath } from "@/lib/swissProgram";
import { startSessionTracking } from "@/lib/session";

// Capture UTM/referrer once on first load so all subsequent tracking events
// can be attributed to their origin (Instagram, Google Ads, partner, etc.).
if (!isSwissPath(window.location.pathname)) {
  captureAttribution();
  startSessionTracking();
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
