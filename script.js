// Get the display
const display = document.querySelector(".display");

// Get buttons
const numberButtons = document.querySelectorAll(".number, .zero");
const operatorButtons = document.querySelectorAll(".operator");
const clearButton = document.querySelector(".clear");
const equalsButton = document.querySelector(".equals");
const decimalButton = document.querySelector(".decimal");
const signButton = document.querySelector(".sign");

// Variables
let firstNumber = "";
let secondNumber = "";
let operator = "";
let waitingForSecond = false; // true right after an operator is pressed
let justCalculated = false;   // true right after = is pressed

// Calculate a result from two numbers and an operator
function calculate(num1, num2, op) {
    let result;

    if (op === "+") {
        result = num1 + num2;
    } else if (op === "-") {
        result = num1 - num2;
    } else if (op === "*") {
        result = num1 * num2;
    } else if (op === "/") {
        if (num2 === 0) {
            return "Error";
        }
        result = num1 / num2;
    }

    // Avoid floating-point noise
    return String(Math.round(result * 1e10) / 1e10);
}

// Shrink the display text as more digits are entered so it always fits
function fitDisplay() {
    const length = display.textContent.length + (display.classList.contains("solved") ? 2 : 0);
    const size = Math.min(32, Math.max(12, Math.floor(310 / (length * 0.6))));
    display.style.fontSize = size + "px";
}

// Run fitDisplay automatically whenever the display text changes
new MutationObserver(fitDisplay).observe(display, { childList: true, characterData: true, subtree: true });

// Expression line (shows what is being solved, e.g. "7 + 5 =")
const expressionDisplay = document.querySelector(".expression");

// Symbols shown to the user for each operator
const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// Everything typed so far up to the last operator, e.g. "18 × 3 +"
let expressionParts = "";

// Set the expression text and shrink it if it gets long
function setExpression(text) {
    expressionDisplay.textContent = text;
    const size = Math.min(16, Math.max(10, Math.floor(310 / (Math.max(text.length, 1) * 0.6))));
    expressionDisplay.style.fontSize = size + "px";
}

// Show the full expression while the user is typing it, e.g. "18 × 3 + 8"
function updateExpression() {
    if (operator === "") {
        setExpression("");
        return;
    }

    let text = expressionParts;

    if (!waitingForSecond) {
        text += " " + display.textContent;
    }

    setExpression(text);
}

// Reset everything
function resetCalculator() {
    display.classList.remove("solved");
    expressionParts = "";
    setExpression("");
    display.textContent = "0";
    firstNumber = "";
    secondNumber = "";
    operator = "";
    waitingForSecond = false;
    justCalculated = false;
}

// Number buttons
numberButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        display.classList.remove("solved");

        const number = button.textContent;

        if (display.textContent === "Error" || justCalculated || waitingForSecond) {
            display.textContent = number;
            justCalculated = false;
            waitingForSecond = false;
        } else if (display.textContent === "0") {
            display.textContent = number;
        } else {
            display.textContent += number;
        }

        updateExpression();

    });

});

// Operator buttons
operatorButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        if (display.textContent === "Error") {
            return;
        }

        display.classList.remove("solved");

        const symbol = symbols[button.textContent];

        // Chaining: 10 + 5 + ... calculates 10 + 5 first
        if (operator !== "" && !waitingForSecond) {
            const typedNumber = display.textContent;
            const result = calculate(Number(firstNumber), Number(typedNumber), operator);
            expressionParts += " " + typedNumber + " " + symbol;

            if (result === "Error") {
                display.textContent = "Error";
                firstNumber = "";
                operator = "";
                waitingForSecond = false;
                updateExpression();
                return;
            }

            display.textContent = result;
            firstNumber = result;
        } else if (operator !== "" && waitingForSecond) {
            // Operator changed before typing the next number: replace the symbol
            expressionParts = expressionParts.slice(0, -1) + symbol;
        } else {
            // First operator (or starting from a previous result)
            firstNumber = display.textContent;
            expressionParts = firstNumber + " " + symbol;
        }

        operator = button.textContent;
        waitingForSecond = true;
        justCalculated = false;

        updateExpression();

    });

});

// Decimal button
decimalButton.addEventListener("click", function() {

    display.classList.remove("solved");

    if (display.textContent === "Error" || justCalculated || waitingForSecond) {
        display.textContent = "0.";
        justCalculated = false;
        waitingForSecond = false;
        updateExpression();
        return;
    }

    if (!display.textContent.includes(".")) {
        display.textContent += ".";
    }

    updateExpression();

});

// Equals button
equalsButton.addEventListener("click", function() {

    if (operator === "" || waitingForSecond) {
        return;
    }

    secondNumber = display.textContent;

    const result = calculate(Number(firstNumber), Number(secondNumber), operator);

    display.textContent = result;

    // Keep the full solved expression visible, e.g. "18 × 3 + 8"
    setExpression(expressionParts + " " + secondNumber);

    // Show "= " in front of the answer (not for errors)
    if (result !== "Error") {
        display.classList.add("solved");
    }

    // Reset
    firstNumber = result === "Error" ? "" : result;
    secondNumber = "";
    operator = "";
    waitingForSecond = false;
    justCalculated = true;

});

// Clear button
clearButton.addEventListener("click", resetCalculator);

// Challenge feature: Positive/negative (+/-) button
signButton.addEventListener("click", function() {

    display.classList.remove("solved");

    if (display.textContent === "Error" || display.textContent === "0" || waitingForSecond) {
        return;
    }

    if (display.textContent.startsWith("-")) {
        display.textContent = display.textContent.slice(1);
    } else {
        display.textContent = "-" + display.textContent;
    }

    if (operator !== "") {
        updateExpression();
    }

});