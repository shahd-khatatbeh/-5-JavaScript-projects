const Calculator = {
    display: document.getElementById('display'),
    currentInput: '0',
    operator: null,
    previousInput: null,
    waitingForOperand: false,

    // Mathematical operations object
    operations: {
        '+': (a, b) => a + b,
        '-': (a, b) => a - b,
        '*': (a, b) => a * b,
        '/': (a, b) => {
            if (b === 0) {
                throw new Error('Division by zero is not allowed');
            }
            return a / b;
        }
    },

    // Update display method
    updateDisplay() {
        this.display.value = this.currentInput;
        this.display.classList.remove('error', 'success');
    },

    // Show error in display
    showError(message) {
        this.display.value = message;
        this.display.classList.add('error');
        this.currentInput = '0';
        this.operator = null;
        this.previousInput = null;
        this.waitingForOperand = false;
    },

    // Show success state
    showSuccess() {
        this.display.classList.add('success');
        setTimeout(() => {
            this.display.classList.remove('success');
        }, 500);
    },

    // Clear all
    clear() {
        this.currentInput = '0';
        this.operator = null;
        this.previousInput = null;
        this.waitingForOperand = false;
        this.updateDisplay();
    },

    // Clear entry (current input only)
    clearEntry() {
        this.currentInput = '0';
        this.updateDisplay();
    },

    // Delete last character
    deleteLast() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    },

    // Add number or decimal point to display
    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentInput = num;
            this.waitingForOperand = false;
        } else {
            if (this.currentInput === '0') {
                this.currentInput = num;
            } else {
                this.currentInput += num;
            }
        }
        this.updateDisplay();
    },

    // Add decimal point
    inputDot() {
        if (this.waitingForOperand) {
            this.currentInput = '0.';
            this.waitingForOperand = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    },

    // Handle operator input
    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput);

        if (this.previousInput === null) {
            this.previousInput = inputValue;
        } else if (this.operator) {
            const currentValue = this.previousInput || 0;
            const newValue = this.operations[this.operator](currentValue, inputValue);

            this.currentInput = String(newValue);
            this.previousInput = newValue;
        }

        this.waitingForOperand = true;
        this.operator = nextOperator;
        this.updateDisplay();
    },

    // Perform calculation
    calculate() {
        const inputValue = parseFloat(this.currentInput);

        if (this.previousInput !== null && this.operator) {
            try {
                const newValue = this.operations[this.operator](this.previousInput, inputValue);
                
                // Check if result is finite
                if (!isFinite(newValue)) {
                    throw new Error('Invalid calculation');
                }

                this.currentInput = String(newValue);
                this.previousInput = null;
                this.operator = null;
                this.waitingForOperand = true;
                
                this.updateDisplay();
                this.showSuccess();
                
            } catch (error) {
                this.showError(error.message);
            }
        }
    }
};

// Global functions for HTML onclick events
const appendToDisplay = (value) => {
    if (['+', '-', '*', '/'].includes(value)) {
        Calculator.inputOperator(value);
    } else if (value === '.') {
        Calculator.inputDot();
    } else {
        Calculator.inputNumber(value);
    }
};

const clearDisplay = () => {
    Calculator.clear();
};

const clearEntry = () => {
    Calculator.clearEntry();
};

const deleteLast = () => {
    Calculator.deleteLast();
};

const calculate = () => {
    Calculator.calculate();
};

// Keyboard support
document.addEventListener('keydown', (event) => {
    const { key } = event;
    
    // Prevent default behavior for calculator keys
    if (/[0-9+\-*/.=]/.test(key) || key === 'Enter' || key === 'Escape' || key === 'Backspace') {
        event.preventDefault();
    }
    
    // Handle number keys
    if (/[0-9]/.test(key)) {
        Calculator.inputNumber(key);
    }
    
    // Handle operator keys
    if (['+', '-', '*', '/'].includes(key)) {
        Calculator.inputOperator(key);
    }
    
    // Handle decimal point
    if (key === '.') {
        Calculator.inputDot();
    }
    
    // Handle equals and enter
    if (key === '=' || key === 'Enter') {
        Calculator.calculate();
    }
    
    // Handle clear (Escape)
    if (key === 'Escape') {
        Calculator.clear();
    }
    
    // Handle backspace
    if (key === 'Backspace') {
        Calculator.deleteLast();
    }
});

// Initialize calculator
document.addEventListener('DOMContentLoaded', () => {
    Calculator.display = document.getElementById('display');
    Calculator.updateDisplay();
    
    console.log('Simple Calculator loaded successfully!');
    console.log('Features:');
    console.log('- Basic arithmetic operations (+, -, *, /)');
    console.log('- Keyboard support');
    console.log('- Error handling (division by zero)');
    console.log('- Clear (C), Clear Entry (CE), and Delete functions');
    console.log('- Responsive design with Bootstrap');
});

// Utility functions for number formatting (ES6 features)
const formatNumber = (num) => {
    return parseFloat(num).toLocaleString('en-US', {
        maximumFractionDigits: 10,
        useGrouping: false
    });
};

// Arrow function for checking if string is numeric
const isNumeric = (str) => !isNaN(str) && !isNaN(parseFloat(str));

// Export for potential module use (ES6 modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Calculator;
}