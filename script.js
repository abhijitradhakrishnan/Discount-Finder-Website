function calculate() {
  let price = parseFloat(document.getElementById("price").value);
  let quantity = parseInt(document.getElementById("quantity").value);
  let finalPrice = parseFloat(document.getElementById("final").value);

  if (isNaN(price) || isNaN(quantity) || isNaN(finalPrice)) {
    document.getElementById("result").innerText = "Please fill all fields!";
    return;
  }

  let total = price * quantity;
  let discountAmount = total - finalPrice;
  let discountPercent = (discountAmount / total) * 100;

  document.getElementById("result").innerHTML = `
    Original Total: ₹${total.toFixed(2)} <br>
    You Saved: ₹${discountAmount.toFixed(2)} <br>
    Discount: ${discountPercent.toFixed(2)}%
  `;
}