
import { useState } from "react";
import Navbar from "./components/Navbar";
import DiscountCalculator from "./calculators/DiscountCalculator";
import WorkingHoursCalculator from "./calculators/WorkingHoursCalculator";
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

      {activePage === "working-hours" && <WorkingHoursCalculator />}
    </div>
  );
}

export default App;
