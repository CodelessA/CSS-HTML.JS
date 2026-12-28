// ========================================
// SIMPLE CALCULATOR
// ========================================

// Universal calculator class
class Calculator {
  constructor() {
    this.operations = {
      add: (a, b) => a + b,
      subtract: (a, b) => a - b,
      multiply: (a, b) => a * b,
      divide: (a, b) => {
        if (b === 0) throw new Error("You can't divide by zero");
        return a / b;
      },
      power: (a, b) => Math.pow(a, b),
      sqrt: (a) => Math.sqrt(a),
      factorial: (a) => {
        if (!Number.isInteger(a)) throw new Error('Factorial needs a whole number');
        if (a === 0 || a === 1) return 1;
        let result = 1;
        for (let i = 2; i <= a; i++) {
          result *= i;
        }
        return result;
      },
      percentage: (value, percent) => (value * percent) / 100,
      compoundInterest: (principal, rate, years) => 
        principal * Math.pow(1 + rate / 100, years),
      logarithm: (a, base = 10) => {
        if (base === 1) throw new Error("The base can't be 1");
        return Math.log(a) / Math.log(base);
      },
      naturalLog: (a) => Math.log(a),
      sine: (a) => Math.sin(a * Math.PI / 180),
      cosine: (a) => Math.cos(a * Math.PI / 180),
      tangent: (a) => {
        if (Math.abs(a % 180) === 90) throw new Error(`tan ${a}° is undefined`);
        return Math.tan(a * Math.PI / 180);
      },
      average: (...numbers) => numbers.reduce((sum, num) => sum + num, 0) / numbers.length,
      mortgage: (principal, rate, years) => {
        const monthlyRate = rate / 100 / 12;
        const months = years * 12;
        if (monthlyRate === 0) return principal / months;
        return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
               (Math.pow(1 + monthlyRate, months) - 1);
      },
      irr: (...cashFlows) => {
        if (!cashFlows.some(v => v < 0) || !cashFlows.some(v => v > 0)) {
          throw new Error('Include at least one negative and one positive value');
        }
        const npv = rate => cashFlows.reduce((sum, v, i) => sum + v / Math.pow(1 + rate, i), 0);

        // Find the first interval where NPV changes sign, then halve it
        const points = [-0.99, -0.9, -0.5, -0.2, 0, 0.1, 0.25, 0.5, 1, 2, 5, 10, 100, 1000, 1000000];
        const i = points.findIndex((p, n) => n > 0 && Math.sign(npv(p)) !== Math.sign(npv(points[n - 1])));
        if (i === -1) throw new Error('No rate of return found for these cash flows');

        let low = points[i - 1];
        let high = points[i];
        for (let step = 0; step < 200; step++) {
          const middle = (low + high) / 2;
          if (Math.sign(npv(middle)) === Math.sign(npv(low))) low = middle;
          else high = middle;
        }
        return (low + high) / 2 * 100; // Return as percentage
      },
      // Unit conversions
      metersToFeet: (meters) => meters * 3.28084,
      feetToMeters: (feet) => feet / 3.28084,
      celsiusToFahrenheit: (celsius) => (celsius * 9/5) + 32,
      fahrenheitToCelsius: (fahrenheit) => (fahrenheit - 32) * 5/9,
      celsiusToKelvin: (celsius) => celsius + 273.15,
      kelvinToCelsius: (kelvin) => kelvin - 273.15,
      kilogramsToPounds: (kg) => kg * 2.20462,
      poundsToKilograms: (pounds) => pounds / 2.20462,
      squareMetersToAcres: (sqm) => sqm * 0.000247105,
      acresToSquareMeters: (acres) => acres / 0.000247105
    };
  }

  // Input validation
  validateInput(value, min = -Infinity, max = Infinity) {
    if (String(value).trim() === '') {
      throw new Error('Fill in every field');
    }
    const num = Number(value);
    if (!Number.isFinite(num)) {
      throw new Error(`"${value}" is not a number`);
    }
    if (num < min || num > max) {
      if (max === Infinity) throw new Error(`Use a value of ${min} or more`);
      throw new Error(`Use a value from ${min} to ${max}`);
    }
    return num;
  }

  // Calculate with error handling
  calculate(operation, inputs) {
    try {
      if (inputs.length === 0) {
        throw new Error('Enter at least one number');
      }
      const validatedInputs = inputs.map(input => 
        this.validateInput(input.value, input.min, input.max)
      );
      
      const result = this.operations[operation](...validatedInputs);
      
      if (Number.isNaN(result)) {
        throw new Error('There is no real result');
      }
      if (!Number.isFinite(result)) {
        throw new Error('The result is too large');
      }
      
      return {
        success: true,
        result: result,
        formatted: this.formatResult(result)
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Format result for display
  formatResult(value) {
    const number = Number(value);
    const size = Math.abs(number);
    // Floating point noise such as sin(180°) = 1.2e-16
    if (size < 1e-12) return '0';
    if (size >= 1e15 || size < 1e-6) {
      return number.toExponential(6).replace(/\.?0+e/, 'e').replace('.', ',');
    }
    return number.toLocaleString('pl-PL', { maximumFractionDigits: 6 });
  }
}

// Initialize calculator
const calculator = new Calculator();

// Calculator functions
function calculateAddition() {
  const inputs = [
    { value: document.getElementById("number1").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("number2").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('add', inputs);
  displayResult('total-sum', result);
}

function calculateSubtraction() {
  const inputs = [
    { value: document.getElementById("number1M").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("number2M").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('subtract', inputs);
  displayResult('total-min', result);
}

function calculatePower() {
  const inputs = [
    { value: document.getElementById("num-pow").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("pow-num").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('power', inputs);
  displayResult('total-pow', result);
}

function calculateSquareRoot() {
  const inputs = [
    { value: document.getElementById("sqrt-num").value, min: 0, max: Infinity }
  ];
  
  const result = calculator.calculate('sqrt', inputs);
  if (result.success) {
    document.getElementById("sqrt-n").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('sqrt-result', result);
}

function calculateFactorial() {
  const inputs = [
    { value: document.getElementById("strong-num").value, min: 0, max: 170 }
  ];
  
  const result = calculator.calculate('factorial', inputs);
  if (result.success) {
    document.getElementById("n-strong").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('n-strongRes', result);
}

function calculateInterest() {
  const inputs = [
    { value: document.getElementById("principal").value, min: 0, max: Infinity },
    { value: document.getElementById("rate").value, min: 0, max: 100 },
    { value: document.getElementById("years").value, min: 0, max: 100 }
  ];
  
  const result = calculator.calculate('compoundInterest', inputs);
  if (result.success) {
    result.formatted = result.result.toLocaleString('pl-PL', {
      style: "currency",
      currency: "PLN"
    });
  }
  displayResult('total-amount', result);
}

// New functions for additional operations
function calculateMultiplication() {
  const inputs = [
    { value: document.getElementById("mult-num1").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("mult-num2").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('multiply', inputs);
  displayResult('mult-result', result);
}

function calculateDivision() {
  const inputs = [
    { value: document.getElementById("div-num1").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("div-num2").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('divide', inputs);
  displayResult('div-result', result);
}

function calculatePercentage() {
  const inputs = [
    { value: document.getElementById("percent-value").value, min: -Infinity, max: Infinity },
    { value: document.getElementById("percent-rate").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('percentage', inputs);
  displayResult('percent-result', result);
}

function calculateLogarithm() {
  const inputs = [
    { value: document.getElementById("log-value").value, min: 0.001, max: Infinity },
    { value: document.getElementById("log-base").value, min: 0.001, max: Infinity }
  ];
  
  const result = calculator.calculate('logarithm', inputs);
  displayResult('log-result', result);
}

function calculateSine() {
  const inputs = [
    { value: document.getElementById("sin-angle").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('sine', inputs);
  if (result.success) {
    document.getElementById("sin-angle-display").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('sin-result', result);
}

function calculateCosine() {
  const inputs = [
    { value: document.getElementById("cos-angle").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('cosine', inputs);
  if (result.success) {
    document.getElementById("cos-angle-display").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('cos-result', result);
}

function calculateTangent() {
  const inputs = [
    { value: document.getElementById("tan-angle").value, min: -Infinity, max: Infinity }
  ];
  
  const result = calculator.calculate('tangent', inputs);
  if (result.success) {
    document.getElementById("tan-angle-display").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('tan-result', result);
}

// New advanced functions
function calculateNaturalLog() {
  const inputs = [
    { value: document.getElementById("ln-value").value, min: 0.001, max: Infinity }
  ];
  
  const result = calculator.calculate('naturalLog', inputs);
  if (result.success) {
    document.getElementById("ln-value-display").textContent = calculator.formatResult(inputs[0].value);
  }
  displayResult('ln-result', result);
}

function calculateAverage() {
  const inputValues = document.getElementById("avg-values").value.split(',').map(v => v.trim()).filter(v => v !== '');
  const inputs = inputValues.map(value => ({ value, min: -Infinity, max: Infinity }));
  
  const result = calculator.calculate('average', inputs);
  displayResult('avg-result', result);
}

function calculateMortgage() {
  const inputs = [
    { value: document.getElementById("mortgage-principal").value, min: 0, max: Infinity },
    { value: document.getElementById("mortgage-rate").value, min: 0, max: 50 },
    { value: document.getElementById("mortgage-years").value, min: 1, max: 50 }
  ];
  
  const result = calculator.calculate('mortgage', inputs);
  if (result.success) {
    result.formatted = result.result.toLocaleString('pl-PL', {
    style: "currency",
      currency: "PLN"
    });
  }
  displayResult('mortgage-result', result);
}

function calculateIRR() {
  const inputValues = document.getElementById("irr-flows").value.split(',').map(v => v.trim()).filter(v => v !== '');
  const inputs = inputValues.map(value => ({ value, min: -Infinity, max: Infinity }));
  
  const result = calculator.calculate('irr', inputs);
  if (result.success) {
    result.formatted = result.result.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + '%';
  }
  displayResult('irr-result', result);
}

// Unit conversion functions
function convertMetersToFeet() {
  const inputs = [
    { value: document.getElementById("meters-input").value, min: 0, max: Infinity }
  ];
  
  const result = calculator.calculate('metersToFeet', inputs);
  displayResult('meters-result', result);
}

function convertFeetToMeters() {
  const inputs = [
    { value: document.getElementById("feet-input").value, min: 0, max: Infinity }
  ];
  
  const result = calculator.calculate('feetToMeters', inputs);
  displayResult('feet-result', result);
}

function convertCelsiusToFahrenheit() {
  const inputs = [
    { value: document.getElementById("celsius-input").value, min: -273.15, max: Infinity }
  ];
  
  const result = calculator.calculate('celsiusToFahrenheit', inputs);
  displayResult('celsius-result', result);
}

function convertFahrenheitToCelsius() {
  const inputs = [
    { value: document.getElementById("fahrenheit-input").value, min: -459.67, max: Infinity }
  ];
  
  const result = calculator.calculate('fahrenheitToCelsius', inputs);
  displayResult('fahrenheit-result', result);
}

function convertKilogramsToPounds() {
  const inputs = [
    { value: document.getElementById("kg-input").value, min: 0, max: Infinity }
  ];
  
  const result = calculator.calculate('kilogramsToPounds', inputs);
  displayResult('kg-result', result);
}

function convertPoundsToKilograms() {
  const inputs = [
    { value: document.getElementById("pounds-input").value, min: 0, max: Infinity }
  ];
  
  const result = calculator.calculate('poundsToKilograms', inputs);
  displayResult('pounds-result', result);
}

// Universal result display function
function displayResult(elementId, result) {
  const element = document.getElementById(elementId);
  if (!element) return;

  element.textContent = result.success ? result.formatted : result.error;
  element.classList.toggle('is-set', result.success);
  element.classList.toggle('is-error', !result.success);
}

// Press Enter in any field to calculate
document.querySelectorAll('.calculator__form').forEach(form => {
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input')) {
      event.preventDefault();
      form.querySelector('.btn').click();
    }
  });
});
