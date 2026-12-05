import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Importazione globale di Bootstrap 5 (CSS e bundle JS per componenti interattivi)
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./index.css";
import "./App.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
