import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import { SavedPostsProvider } from "./context/SavedPostsContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <SavedPostsProvider>
        <App />
      </SavedPostsProvider>
    </AuthProvider>
  </StrictMode>,
);
