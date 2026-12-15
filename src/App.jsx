
import { useState } from "react";
import Navbar from "./components/Navbar";
import DiscountCalculator from "./calculators/DiscountCalculator";
import WorkingHoursCalculator from "./calculators/WorkingHoursCalculator";
import MonthlyTracker from "./calculators/MonthlyTracker";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("discount");

  return (
    <div className="app">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {activePage === "discount" && <DiscountCalculator />}

      {activePage === "working-hours" && (
        <WorkingHoursCalculator />
      )}

      {activePage === "monthly-tracker" && (
        <MonthlyTracker />
      )}
    </div>
  );
}

export default App;
