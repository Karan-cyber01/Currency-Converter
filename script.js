
document.addEventListener('DOMContentLoaded', () => {
    const amountInput = document.getElementById('amount');
    const fromSelect = document.getElementById('from');
    const toSelect = document.getElementById('to');
    const convertBtn = document.getElementById('convert');
    const resetBtn = document.getElementById('reset');
    const resultDiv = document.getElementById('result');
    
    // Sum calculator elements
    const addToSumBtn = document.getElementById('addToSum');
    const clearSumBtn = document.getElementById('clearSum');
    const sumCurrencySelect = document.getElementById('sumCurrency');
    const sumItemsDiv = document.getElementById('sumItems');
    const totalSumDiv = document.getElementById('totalSum');
    
    // History elements
    const conversionHistoryDiv = document.getElementById('conversionHistory');
    const clearHistoryBtn = document.getElementById('clearHistory');
    
    // Data storage
    let sumItems = [];
    let conversionHistory = [];
    let lastConversion = null;
  
    // Currency data: Code -> {name, flag}
    const currencyData = {
      "USD": { name: "United States Dollar", flag: "🇺🇸" },
      "EUR": { name: "Euro", flag: "🇪🇺" },
      "GBP": { name: "British Pound", flag: "🇬🇧" },
      "INR": { name: "Indian Rupee", flag: "🇮🇳" },
      "JPY": { name: "Japanese Yen", flag: "🇯🇵" },
      "AUD": { name: "Australian Dollar", flag: "🇦🇺" },
      "CAD": { name: "Canadian Dollar", flag: "🇨🇦" },
      "CNY": { name: "Chinese Yuan", flag: "🇨🇳" },
      "BRL": { name: "Brazilian Real", flag: "🇧🇷" },
      "ZAR": { name: "South African Rand", flag: "🇿🇦" },
      "RUB": { name: "Russian Ruble", flag: "🇷🇺" },
      "SGD": { name: "Singapore Dollar", flag: "🇸🇬" },
      "NZD": { name: "New Zealand Dollar", flag: "🇳🇿" },
      "CHF": { name: "Swiss Franc", flag: "🇨🇭" },
      "KRW": { name: "South Korean Won", flag: "🇰🇷" },
      "SEK": { name: "Swedish Krona", flag: "🇸🇪" },
      "NOK": { name: "Norwegian Krone", flag: "🇳🇴" },
      "MXN": { name: "Mexican Peso", flag: "🇲🇽" },
      "THB": { name: "Thai Baht", flag: "🇹🇭" },
      "AED": { name: "UAE Dirham", flag: "🇦🇪" }
      // Add more if needed
    };
  
    const exchangeRates = {
      "USD": 1.00, "EUR": 0.90, "GBP": 0.77, "INR": 83.20, "JPY": 155.50,
      "AUD": 1.49, "CAD": 1.33, "CNY": 7.20, "BRL": 5.10, "ZAR": 18.30,
      "RUB": 92.00, "SGD": 1.34, "NZD": 1.61, "CHF": 0.87, "KRW": 1320.00,
      "SEK": 10.85, "NOK": 10.55, "MXN": 16.90, "THB": 36.10, "AED": 3.67
    };
  
    // Populate dropdowns
    Object.keys(exchangeRates).forEach(code => {
      const info = currencyData[code] || { name: code, flag: "" };
      const optionText = `${info.flag} ${info.name} (${code})`;
  
      const optionFrom = new Option(optionText, code);
      const optionTo = new Option(optionText, code);
      const optionSum = new Option(optionText, code);
  
      fromSelect.appendChild(optionFrom);
      toSelect.appendChild(optionTo);
      sumCurrencySelect.appendChild(optionSum);
    });
  
    convertBtn.addEventListener('click', () => {
      const amount = parseFloat(amountInput.value);
      const from = fromSelect.value;
      const to = toSelect.value;
  
      if (isNaN(amount) || !from || !to) {
        alert("Please enter a valid amount and select both currencies.");
        return;
      }
  
      const usdAmount = amount / exchangeRates[from];
      const converted = usdAmount * exchangeRates[to];
  
      resultDiv.textContent = `${converted.toFixed(2)} ${to}`;
      
      // Store the last conversion for adding to sum
      lastConversion = {
        originalAmount: amount,
        fromCurrency: from,
        convertedAmount: converted,
        toCurrency: to
      };
      
      // Add to history
      const historyEntry = `${amount} ${from} → ${converted.toFixed(2)} ${to}`;
      conversionHistory.unshift(historyEntry);
      updateHistoryDisplay();
    });
  
    resetBtn.addEventListener('click', () => {
      amountInput.value = '';
      fromSelect.selectedIndex = 0;
      toSelect.selectedIndex = 0;
      resultDiv.textContent = '0.00';
      lastConversion = null;
    });
    
    // Sum calculator functionality
    addToSumBtn.addEventListener('click', () => {
      if (!lastConversion) {
        alert("Please perform a conversion first!");
        return;
      }
      
      if (!sumCurrencySelect.value) {
        alert("Please select a sum currency!");
        return;
      }
      
      // Convert the last conversion result to the sum currency
      const targetCurrency = sumCurrencySelect.value;
      const usdAmount = lastConversion.convertedAmount / exchangeRates[lastConversion.toCurrency];
      const amountInSumCurrency = usdAmount * exchangeRates[targetCurrency];
      
      const sumItem = {
        id: Date.now(),
        originalAmount: lastConversion.originalAmount,
        originalCurrency: lastConversion.fromCurrency,
        amountInSumCurrency: amountInSumCurrency,
        sumCurrency: targetCurrency
      };
      
      sumItems.push(sumItem);
      updateSumDisplay();
      calculateTotal();
    });
    
    clearSumBtn.addEventListener('click', () => {
      sumItems = [];
      updateSumDisplay();
      calculateTotal();
    });
    
    sumCurrencySelect.addEventListener('change', () => {
      if (sumItems.length > 0) {
        // Recalculate all items in the new currency
        sumItems = sumItems.map(item => {
          const usdAmount = item.amountInSumCurrency / exchangeRates[item.sumCurrency];
          const newAmount = usdAmount * exchangeRates[sumCurrencySelect.value];
          return {
            ...item,
            amountInSumCurrency: newAmount,
            sumCurrency: sumCurrencySelect.value
          };
        });
        updateSumDisplay();
        calculateTotal();
      }
    });
    
    clearHistoryBtn.addEventListener('click', () => {
      conversionHistory = [];
      updateHistoryDisplay();
    });
    
    // Helper functions
    function updateSumDisplay() {
      if (sumItems.length === 0) {
        sumItemsDiv.innerHTML = '<div style="text-align: center; color: #666;">No items added</div>';
        return;
      }
      
      sumItemsDiv.innerHTML = sumItems.map(item => `
        <div class="sum-item">
          <span>${item.originalAmount} ${item.originalCurrency} = ${item.amountInSumCurrency.toFixed(2)} ${item.sumCurrency}</span>
          <button class="sum-item-remove" onclick="removeSumItem(${item.id})">×</button>
        </div>
      `).join('');
    }
    
    function calculateTotal() {
      const total = sumItems.reduce((sum, item) => sum + item.amountInSumCurrency, 0);
      const currency = sumCurrencySelect.value || '';
      totalSumDiv.textContent = `${total.toFixed(2)} ${currency}`;
    }
    
    function updateHistoryDisplay() {
      if (conversionHistory.length === 0) {
        conversionHistoryDiv.innerHTML = '<div style="text-align: center; color: #666;">No conversions yet</div>';
        return;
      }
      
      const recentHistory = conversionHistory.slice(0, 10); // Show last 10 conversions
      conversionHistoryDiv.innerHTML = recentHistory.map(entry => 
        `<div class="history-item">${entry}</div>`
      ).join('');
    }
    
    // Global function for removing sum items
    window.removeSumItem = function(id) {
      sumItems = sumItems.filter(item => item.id !== id);
      updateSumDisplay();
      calculateTotal();
    };
    
    // Initialize displays
    updateSumDisplay();
    calculateTotal();
    updateHistoryDisplay();
  });
  
