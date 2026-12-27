import "./styles/fonts.css";
import "./styles/global.css";
import "./styles/hierarchy.css";
import "./styles/brand-colors.css";
import "./styles/header-utility-width.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ToastProvider } from "./components/ui/Toast";
import { IconContext } from "@phosphor-icons/react";
import { RealtimeBridge } from "./services/RealtimeBridge";
import { ApiAvailabilityGate } from "./app/ApiAvailabilityGate";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <LanguageProvider>
        <IconContext.Provider value={{ weight: "bold", size: 20 }}>
          <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation}>
              <ApiAvailabilityGate>
                <AuthProvider>
                  <ToastProvider>
                    <RealtimeBridge />
                    <App />
                  </ToastProvider>
                </AuthProvider>
              </ApiAvailabilityGate>
            </LazyMotion>
          </MotionConfig>
        </IconContext.Provider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
