import { StrictMode } from "react";
import ReactDom from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { SavedProvider } from "./context/SavedContext.jsx";
import "./index.css";

ReactDom.createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <SavedProvider>
                    <App />
                </SavedProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
);
