
import { useState, useRef, useEffect } from "react";

function DiscountCalculator() {
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [target, setTarget] = useState("");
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

  // Keyboard navigation between all fields and the Calculate button
  function handleKeyboardNavigation(e) {
    const allowedKeys = ["Enter", "ArrowDown", "ArrowUp"];

    if (!allowedKeys.includes(e.key)) return;

    e.preventDefault();

    const container = e.currentTarget.closest(".calculator-container");

    const fields = Array.from(
      container.querySelectorAll("input, select, button")
    );

    const currentIndex = fields.indexOf(e.currentTarget);

    if (currentIndex === -1) return;

    // Enter on Calculate button runs the calculation
    if (e.currentTarget.tagName === "BUTTON" && e.key === "Enter") {
      calculate();
      return;
    }

    // Determine the next or previous field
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
    const itemPrice = Number(price);
    const itemQuantity = Number(quantity);
    const targetPrice = Number(target);

    if (
      price === "" ||
      target === "" ||
      !Number.isFinite(itemPrice) ||
      !Number.isInteger(itemQuantity) ||
      !Number.isFinite(targetPrice) ||
      itemPrice <= 0 ||
      itemQuantity <= 0 ||
      targetPrice < 0
    ) {
      setResult({
        type: "error",
        message: "Please enter valid values in all fields!",
      });
      return;
    }

    const totalPaise = Math.round(itemPrice * 100) * itemQuantity;
    const targetPaise = Math.round(targetPrice * 100);
    const total = totalPaise / 100;

    if (targetPaise > totalPaise) {
      setResult({
        type: "error",
        message: "Target price cannot be more than total price!",
      });
      return;
    }

    const minimumFinal = targetPaise;
    const maximumFinal = targetPaise + 99;

    let bestDiscount = null;
    let bestFinalPaise = null;

    for (let discountUnits = 10000; discountUnits >= 0; discountUnits--) {
      const remainingPercent = 10000 - discountUnits;

      const testFinalPaise = Math.round(
        (totalPaise * remainingPercent) / 10000
      );

      if (
        testFinalPaise >= minimumFinal &&
        testFinalPaise <= maximumFinal
      ) {
        bestDiscount = discountUnits / 100;
        bestFinalPaise = testFinalPaise;
        break;
      }
    }

    if (bestDiscount === null) {
      setResult({
        type: "error",
        message:
          "No suitable discount found! No two-decimal discount percentage produces a final price within your acceptable range.",
      });
      return;
    }

    setResult({
      type: "success",
      total: total.toFixed(2),
      target: (targetPaise / 100).toFixed(2),
      discount: bestDiscount.toFixed(2),
      final: (bestFinalPaise / 100).toFixed(2),
    });
  }

  return (
    <main className="calculator-container">
      <h2>💸 Discount Calculator</h2>

      <div className="form-group">
        <label htmlFor="price">Price of 1 Item (₹)</label>
        <input
          type="number"
          id="price"
          placeholder="Enter item price"
          min="0.01"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onKeyDown={handleKeyboardNavigation}
        />
      </div>

      <div className="form-group">
        <label htmlFor="quantity">Number of Items</label>
        <select
          id="quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          onKeyDown={handleKeyboardNavigation}
        >
          <option value="1">1 item</option>
          <option value="2">2 items</option>
          <option value="3">3 items</option>
          <option value="4">4 items</option>
          <option value="5">5 items</option>
          <option value="10">10 items</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="target">Target Final Price (₹)</label>
        <input
          type="number"
          id="target"
          placeholder="Enter desired final price"
          min="0"
          step="0.01"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          onKeyDown={handleKeyboardNavigation}
        />
      </div>

      <p className="hint">
        Final price can be from the target amount up to ₹0.99 above it.
      </p>

      <button
        type="button"
        onClick={calculate}
        onKeyDown={handleKeyboardNavigation}
      >
        Calculate Discount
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
            <p><strong>Total Price: ₹{result.total}</strong></p>
            <p><strong>Target Price: ₹{result.target}</strong></p>
            <hr />
            <p>✅ Use Discount: <strong>{result.discount}%</strong></p>
            <p>Final Price (estimated in TexMate): ₹{result.final}</p>
          </>
        )}
      </div>
    </main>
  );
}

export default DiscountCalculator;
