
import { useState, useRef, useEffect } from "react";

function WorkingHoursCalculator() {
  const [firstTime, setFirstTime] = useState("");
  const [secondTime, setSecondTime] = useState("");
  const [result, setResult] = useState(null);

  const resultRef = useRef(null);

  // Automatically scroll to the result after calculation
  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [result]);

  // Keyboard navigation between fields and Calculate button
  function handleKeyboardNavigation(e) {
    const allowedKeys = ["Enter", "ArrowDown", "ArrowUp"];

    if (!allowedKeys.includes(e.key)) return;

    e.preventDefault();

    const container = e.currentTarget.closest(".calculator-container");

    const fields = Array.from(
      container.querySelectorAll("input, button")
    );

    const currentIndex = fields.indexOf(e.currentTarget);

    if (currentIndex === -1) return;

    // Enter on Calculate button runs the calculation
    if (e.currentTarget.tagName === "BUTTON" && e.key === "Enter") {
      calculate();
      return;
    }

    let nextIndex =
      e.key === "ArrowUp"
        ? currentIndex - 1
        : currentIndex + 1;

    // Loop navigation
    if (nextIndex >= fields.length) {
      nextIndex = 0;
    }

    if (nextIndex < 0) {
      nextIndex = fields.length - 1;
    }

    fields[nextIndex].focus();
  }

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

    const difference = Math.abs(time2 - time1);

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
          onKeyDown={handleKeyboardNavigation}
        />
      </div>

      <div className="form-group">
        <label htmlFor="secondTime">Second Time</label>
        <input
          type="time"
          id="secondTime"
          value={secondTime}
          onChange={(e) => setSecondTime(e.target.value)}
          onKeyDown={handleKeyboardNavigation}
        />
      </div>

      <button
        type="button"
        onClick={calculate}
        onKeyDown={handleKeyboardNavigation}
      >
        Calculate Time
      </button>

      <div
        ref={resultRef}
        className={`result ${result?.type || ""}`}
        aria-live="polite"
      >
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
