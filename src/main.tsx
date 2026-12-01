import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { requestPersistence } from "./store/storage";
import "./styles/themes.css";
import "./styles/global.css";

requestPersistence();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
