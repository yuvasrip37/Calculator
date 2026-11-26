const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const buttons = document.querySelectorAll(".btn");

let currentInput = "";
let justCalculated = false;

const operators = ["+", "-", "*", "/"];

function formatDisplay(expr) {
  return expr.replace(/\*/g, "×").replace(/\//g, "÷");
}

function updateScreen() {
  expressionEl.textContent = formatDisplay(currentInput);
  if (!currentInput) {
    resultEl.textContent = "0";
  }
}

function clearAll() {
  currentInput = "";
  justCalculated = false;
  resultEl.textContent = "0";
  expressionEl.textContent = "";
}

function deleteLast() {
  if (justCalculated) {
    clearAll();
    return;
  }
  currentInput = currentInput.slice(0, -1);
  updateScreen();
  if (!currentInput) {
    resultEl.textContent = "0";
  }
}

function appendValue(val) {
  const lastChar = currentInput.slice(-1);

  // If user starts with an operator (except minus), ignore or prepend 0
  if (!currentInput && operators.includes(val) && val !== "-") {
    return;
  }

  // Prevent consecutive operators; replace previous operator if needed
  if (operators.includes(val) && operators.includes(lastChar)) {
    currentInput = currentInput.slice(0, -1) + val;
    updateScreen();
    return;
  }

  // Prevent multiple decimals in the same number segment
  if (val === ".") {
    const parts = currentInput.split(/[+\-*/]/);
    const lastNumber = parts[parts.length - 1];
    if (lastNumber.includes(".")) {
      return;
    }
    if (lastNumber === "") {
      val = "0.";
    }
  }

  // If starting a fresh number after '='
  if (justCalculated) {
    justCalculated = false;
    if (!operators.includes(val)) {
      currentInput = val;
      updateScreen();
      return;
    }
  }

  currentInput += val;
  updateScreen();
}

function calculateResult() {
  if (!currentInput) return;

  // Trim trailing operators before evaluating
  let sanitized = currentInput;
  while (operators.includes(sanitized.slice(-1))) {
    sanitized = sanitized.slice(0, -1);
  }

  if (!sanitized) {
    clearAll();
    return;
  }

  try {
    // Allow only digits, basic math operators, decimal points, spaces, parentheses
    if (!/^[0-9+\-*/().\s]+$/.test(sanitized)) {
      throw new Error("Invalid input");
    }

    const evaluated = Function(`"use strict"; return (${sanitized})`)();

    if (typeof evaluated !== "number" || !Number.isFinite(evaluated)) {
      resultEl.textContent = "Error";
      justCalculated = true;
      return;
    }

    // Avoid floating point precision noise like 0.30000000000000004
    const cleanResult = Number(evaluated.toPrecision(12));
    expressionEl.textContent = formatDisplay(sanitized) + " =";
    resultEl.textContent = String(cleanResult);
    currentInput = String(cleanResult);
    justCalculated = true;
  } catch (err) {
    resultEl.textContent = "Error";
    justCalculated = true;
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const value = button.dataset.value;

    if (action === "clear") {
      clearAll();
    } else if (action === "delete") {
      deleteLast();
    } else if (action === "calculate") {
      calculateResult();
    } else if (value) {
      appendValue(value);
    }
  });
});

// Optional: Keyboard support
document.addEventListener("keydown", (e) => {
  if ((e.key >= "0" && e.key <= "9") || operators.includes(e.key) || e.key === ".") {
    appendValue(e.key);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculateResult();
  } else if (e.key === "Backspace") {
    deleteLast();
  } else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
    clearAll();
  }
});