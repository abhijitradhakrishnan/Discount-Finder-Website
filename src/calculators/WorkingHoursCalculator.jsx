
import { useState } from "react";

function WorkingHoursCalculator() {
  const [firstTime, setFirstTime] = useState("");
  const [secondTime, setSecondTime] = useState("");
  const [result, setResult] = useState(null);

  function calculate() {
    if (!firstTime || !secondTime) {
      setResult({
        type: "error",
        message: "Please enter both times.",
      });
      return;
    }

    const [h1, m1] = firstTime.split(":").map(Number);
    const [h2, m2] = secondTime.split(":").map(Number);

    const time1 = h1 * 60 + m1;
    const time2 = h2 * 60 + m2;

    let difference = Math.abs(time2 - time1);

    const hours = Math.floor(difference / 60);
    const minutes = difference % 60;

    setResult({
      type: "success",
      hours,
      minutes,
    });
  }

  return (
    <main className="calculator-container">
      <h2>⏱️ Time Calculator</h2>

      <div className="form-group">
        <label htmlFor="firstTime">First Time</label>
        <input
          type="time"
          id="firstTime"
          value={firstTime}
          onChange={(e) => setFirstTime(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="secondTime">Second Time</label>
        <input
          type="time"
          id="secondTime"
          value={secondTime}
          onChange={(e) => setSecondTime(e.target.value)}
        />
      </div>

      <button type="button" onClick={calculate}>
        Calculate Time
      </button>

      <div className={`result ${result?.type || ""}`} aria-live="polite">
        {!result && <p>Your result will appear here</p>}

        {result?.type === "error" && <p>{result.message}</p>}

        {result?.type === "success" && (
          <>
            <p>Time Difference</p>
            <h2>
              {result.hours} hours {result.minutes} minutes
            </h2>
          </>
        )}
      </div>
    </main>
  );
}

export default WorkingHoursCalculator;
