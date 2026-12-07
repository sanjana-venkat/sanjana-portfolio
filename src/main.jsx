import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Self-hosted, so the type arrives with the bundle instead of behind a
// render-blocking request to Google.
import "@fontsource-variable/kalnia/wght.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
