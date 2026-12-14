function calculate() {
  // 📥 Get inputs
  const price = Number(document.getElementById("price").value);
  const quantity = Number(document.getElementById("quantity").value);
  const target = Number(document.getElementById("final").value);

  const result = document.getElementById("result");

  // ⚠️ Validate inputs
  if (
    document.getElementById("price").value === "" ||
    document.getElementById("quantity").value === "" ||
    document.getElementById("final").value === "" ||
    !Number.isFinite(price) ||
    !Number.isInteger(quantity) ||
    !Number.isFinite(target) ||
    price <= 0 ||
    quantity <= 0 ||
    target < 0
  ) {
    result.innerText = "Please enter valid values in all fields!";
    return;
  }

  // 💰 Calculate total in paise to reduce floating-point errors
  const totalPaise = Math.round(price * 100) * quantity;
  const targetPaise = Math.round(target * 100);

  const total = totalPaise / 100;

  // ❗ Target cannot exceed total
  if (targetPaise > totalPaise) {
    result.innerText =
      "Target price cannot be more than total price!";
    return;
  }

  // 🎯 Acceptable range:
  // Final price >= Target
  // Final price <= Target + ₹0.99
  const minimumFinal = targetPaise;
  const maximumFinal = targetPaise + 99;

  let bestDiscount = null;
  let bestFinalPaise = null;

  // 🔍 Search all discount percentages from 100% down to 0%
  // Each step represents 0.01%
  // This assumes TexMate accepts two decimal places.

  for (let discountUnits = 10000; discountUnits >= 0; discountUnits--) {

    // Calculate using the exact percentage we will display
    const remainingPercent = 10000 - discountUnits;

    // Simulate final price rounded to the nearest paise
    const testFinalPaise = Math.round(
      (totalPaise * remainingPercent) / 10000
    );

    // ✅ Check our confirmed acceptable range
    if (
      testFinalPaise >= minimumFinal &&
      testFinalPaise <= maximumFinal
    ) {
      bestDiscount = discountUnits / 100;
      bestFinalPaise = testFinalPaise;
      break;
    }
  }

  // ❌ No suitable discount found
  if (bestDiscount === null) {
    result.innerHTML = `
      ⚠️ No suitable discount found!<br>
      No two-decimal discount percentage produces a final
      price within your acceptable range.
    `;
    return;
  }

  // 🖥️ Display results
  const bestFinal = (bestFinalPaise / 100).toFixed(2);

  result.innerHTML = `
    <b>Total Price: ₹${total.toFixed(2)}</b><br>
    <b>Target Price: ₹${(targetPaise / 100).toFixed(2)}</b>
    <hr>
    ✅ Use Discount: <b>${bestDiscount.toFixed(2)}%</b><br>
    Final Price (estimated in TexMate): ₹${bestFinal}
  `;
}