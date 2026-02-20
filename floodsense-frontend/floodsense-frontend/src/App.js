import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { StatusBanner } from "./components/StatusBanner";
import Dashboard from "./pages/Dashboard";
import Sensors from "./pages/Sensors";
import Alerts from "./pages/Alerts";
import Predict from "./pages/Predict";
import Model from "./pages/Model";
import "./index.css";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div style={{ minHeight: "100vh", background: "#3ccef3", color: "#e0e0e0" }}>
          <StatusBanner />
          <Navbar />
          <Routes>
            <Route path="/"        element={<Dashboard />} />
            <Route path="/sensors" element={<Sensors />} />
            <Route path="/alerts"  element={<Alerts />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/model"   element={<Model />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
