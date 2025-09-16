document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('root');

  // Helper function to re-attach event listeners after innerHTML updates
  const attachEventListeners = () => {
    // Re-attach event listener for upload form
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
      uploadForm.removeEventListener('submit', handleUploadSubmit); // Prevent duplicate listeners
      uploadForm.addEventListener('submit', handleUploadSubmit);
    }

    // Re-attach event listener for property form
    const propertyForm = document.getElementById('propertyForm');
    if (propertyForm) {
      propertyForm.removeEventListener('submit', handlePropertySubmit); // Prevent duplicate listeners
      propertyForm.addEventListener('submit', handlePropertySubmit);
    }

    // Re-attach event listener for manual transaction form
    const manualTransactionForm = document.getElementById('manualTransactionForm');
    if (manualTransactionForm) {
      manualTransactionForm.removeEventListener('submit', handleManualTransactionSubmit); // Prevent duplicate listeners
      manualTransactionForm.addEventListener('submit', handleManualTransactionSubmit);
    }
  };

  // --- Property Management --- 
  const renderPropertyManagement = async () => {
    const propertiesResponse = await fetch('/properties');
    const properties = await propertiesResponse.json();

    const propertyListHtml = properties.map(p => `<li>${p.name} (${p.address}) - Class Code: ${p.classCode} (_id: ${p._id})</li>`).join('');

    root.innerHTML = `
      <h1>Accounting Dashboard</h1>
      <div id="dashboard-metrics"></div>

      <h2>Upload Quickbooks File</h2>
      <form id="uploadForm" enctype="multipart/form-data">
        <input type="file" name="quickbooksFile" id="quickbooksFile">
        <button type="submit">Upload File</button>
      </form>
      <div id="uploadStatus"></div>

      <h2>Properties</h2>
      <form id="propertyForm">
        <input type="text" id="propertyName" placeholder="Property Name" required>
        <input type="text" id="propertyAddress" placeholder="Property Address" required>
        <input type="text" id="propertyClassCode" placeholder="Class Code" required>
        <button type="submit">Add Property</button>
      </form>
      <ul id="propertyList">
        ${propertyListHtml}
      </ul>
      
      <h2>Enter Manual Transaction</h2>
      <form id="manualTransactionForm">
        <input type="text" id="transactionDescription" placeholder="Description" required>
        <input type="number" id="transactionAmount" placeholder="Amount" step="0.01" required>
        <select id="transactionType" required>
          <option value="">Select Type</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input type="date" id="transactionDate" required>
        <input type="text" id="transactionPropertyId" placeholder="Property ID (e.g., property _id from list above)" required>
        <input type="text" id="transactionClassCode" placeholder="Class Code" required>
        <button type="submit">Add Transaction</button>
      </form>
      <div id="manualTransactionStatus"></div>

      <h2>Transactions</h2>
      <div id="transactionsList">Loading transactions...</div>
    `;

    attachEventListeners(); // Re-attach all event listeners after content update
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();
    const fileInput = document.getElementById('quickbooksFile');
    const file = fileInput.files[0];
    const uploadStatus = document.getElementById('uploadStatus'); // Use local variable here

    if (!file) {
      uploadStatus.textContent = 'Please select a file to upload.';
      uploadStatus.style.color = 'red';
      return;
    }

    const formData = new FormData();
    formData.append('quickbooksFile', file);

    try {
      const response = await fetch('/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.text();
      if (response.ok) {
        uploadStatus.textContent = result;
        uploadStatus.style.color = 'green';
        fetchAndRenderTransactions(); // Refresh transactions after upload
      } else {
        uploadStatus.textContent = `Upload failed: ${result}`;
        uploadStatus.style.color = 'red';
      }
    } catch (error) {
      uploadStatus.textContent = `Error during upload: ${error.message}`;
      uploadStatus.style.color = 'red';
      console.error('Error:', error);
    }
  };

  const handlePropertySubmit = async (event) => {
    event.preventDefault();
    const name = document.getElementById('propertyName').value;
    const address = document.getElementById('propertyAddress').value;
    const classCode = document.getElementById('propertyClassCode').value;

    const response = await fetch('/properties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, address, classCode }),
    });

    if (response.ok) {
      document.getElementById('propertyName').value = '';
      document.getElementById('propertyAddress').value = '';
      document.getElementById('propertyClassCode').value = '';
      renderPropertyManagement(); // Re-render to show new property
      fetchAndRenderTransactions(); // Refresh transactions as well
    } else {
      alert('Failed to add property.');
    }
  };

  const handleManualTransactionSubmit = async (event) => {
    event.preventDefault();
    const description = document.getElementById('transactionDescription').value;
    const amount = document.getElementById('transactionAmount').value;
    const type = document.getElementById('transactionType').value;
    const date = document.getElementById('transactionDate').value;
    const propertyId = document.getElementById('transactionPropertyId').value;
    const classCode = document.getElementById('transactionClassCode').value;
    const manualTransactionStatus = document.getElementById('manualTransactionStatus');

    try {
      const response = await fetch('/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, amount, type, date, propertyId, classCode }),
      });

      const result = await response.json();
      if (response.ok) {
        manualTransactionStatus.textContent = 'Transaction added successfully!';
        manualTransactionStatus.style.color = 'green';
        document.getElementById('manualTransactionForm').reset();
        fetchAndRenderTransactions(); // Refresh transactions and metrics
      } else {
        manualTransactionStatus.textContent = `Failed to add transaction: ${result.message || JSON.stringify(result)}`;
        manualTransactionStatus.style.color = 'red';
      }
    } catch (error) {
      manualTransactionStatus.textContent = `Error adding transaction: ${error.message}`;
      manualTransactionStatus.style.color = 'red';
      console.error('Error:', error);
    }
  };

  // --- Transaction and Financials Display ---
  const fetchAndRenderTransactions = async () => {
    const transactionsResponse = await fetch('/transactions');
    const transactions = await transactionsResponse.json();
    const transactionsListDiv = document.getElementById('transactionsList');
    const dashboardMetricsDiv = document.getElementById('dashboard-metrics');

    if (transactions.length === 0) {
      transactionsListDiv.innerHTML = '<p>No transactions uploaded or entered yet.</p>';
      dashboardMetricsDiv.innerHTML = '<p>Upload files or enter transactions to see metrics.</p>';
      return;
    }

    // Basic rendering of transactions
    const transactionHtml = transactions.map(t => {
      const date = new Date(t.uploadedAt).toLocaleDateString();

      let transactionDetailsHtml = '';
      if (t.type === 'qbo_upload' && t.data && t.data.QBPOSXML && t.data.QBPOSXML.BANKTRANLIST && t.data.QBPOSXML.BANKTRANLIST.STMTTRN) {
        const stmtTrn = t.data.QBPOSXML.BANKTRANLIST.STMTTRN;
        const transactionsArray = Array.isArray(stmtTrn) ? stmtTrn : [stmtTrn];
        transactionDetailsHtml = transactionsArray.map(st => `
          <p>Type: ${st.TRNTYPE}, Date: ${st.DTPOSTED}, Amount: ${st.TRNAMT}, Memo: ${st.MEMO || 'N/A'}</p>
          <p>Source: QBO Upload, Property ID: ${st.PROPERTYID || 'N/A'}, Class Code: ${st.CLASSCODE || 'N/A'}</p>
        `).join('');
      } else if (t.type === 'manual_invoice') {
        // These are already normalized in server.js, but let's display based on original invoice data for clarity
        transactionDetailsHtml = `
          <p>Type: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.TRNTYPE}, Date: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.DTPOSTED}, Amount: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.TRNAMT}, Memo: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.MEMO || 'N/A'}</p>
          <p>Source: Manual Entry, Property ID: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.PROPERTYID || 'N/A'}, Class Code: ${t.data.QBPOSXML.BANKTRANLIST.STMTTRN.CLASSCODE || 'N/A'}</p>
        `;
      } else if (t.type === 'file_upload') {
        transactionDetailsHtml = '<p>File uploaded (not parsed, manual entry preferred).</p>';
      }
      
      return `
        <div class="transaction-item">
          <h3>File: ${t.filename} (${date})</h3>
          ${transactionDetailsHtml}
        </div>
      `;
    }).join('');
    transactionsListDiv.innerHTML = transactionHtml;

    // --- Calculate Metrics (Expenses, Rent, P&L) ---
    let totalIncome = 0;
    let totalExpenses = 0;
    const propertyPnl = {}; // To store P&L per property/class code

    for (const t of transactions) {
      let transactionsToProcess = [];

      if (t.type === 'qbo_upload' && t.data && t.data.QBPOSXML && t.data.QBPOSXML.BANKTRANLIST && t.data.QBPOSXML.BANKTRANLIST.STMTTRN) {
        const stmtTrn = t.data.QBPOSXML.BANKTRANLIST.STMTTRN;
        transactionsToProcess = Array.isArray(stmtTrn) ? stmtTrn : [stmtTrn];
      } else if (t.type === 'manual_invoice') {
        // Manual invoices are already normalized to have a similar structure for processing
        transactionsToProcess = [t.data.QBPOSXML.BANKTRANLIST.STMTTRN];
      }

      for (const st of transactionsToProcess) {
        const amount = parseFloat(st.TRNAMT);
        if (isNaN(amount)) continue; 

        const propertyId = st.PROPERTYID;
        const classCode = st.CLASSCODE;

        if (!propertyPnl[propertyId]) {
          propertyPnl[propertyId] = { income: 0, expense: 0, classPnl: {} };
        }
        if (!propertyPnl[propertyId].classPnl[classCode]) {
          propertyPnl[propertyId].classPnl[classCode] = { income: 0, expense: 0 };
        }

        if (amount > 0) {
          totalIncome += amount;
          propertyPnl[propertyId].income += amount;
          propertyPnl[propertyId].classPnl[classCode].income += amount;
        } else {
          totalExpenses += Math.abs(amount);
          propertyPnl[propertyId].expense += Math.abs(amount);
          propertyPnl[propertyId].classPnl[classCode].expense += Math.abs(amount);
        }
      }
    }

    const netProfitLoss = totalIncome - totalExpenses;

    let propertyPnlHtml = '<h2>P&L by Property</h2>';
    for (const propId in propertyPnl) {
      const propData = propertyPnl[propId];
      const propNet = propData.income - propData.expense;
      propertyPnlHtml += `
        <div class="metrics-card">
          <h3>Property ID: ${propId}</h3>
          <p>Income: $${propData.income.toFixed(2)}</p>
          <p>Expenses: $${propData.expense.toFixed(2)}</p>
          <p>Net P/L: $${propNet.toFixed(2)}</p>
          <h4>Class Codes:</h4>
          <ul>
            ${Object.keys(propData.classPnl).map(classCode => `
              <li>${classCode}: Income: $${propData.classPnl[classCode].income.toFixed(2)}, Expenses: $${propData.classPnl[classCode].expense.toFixed(2)}, Net P/L: $${(propData.classPnl[classCode].income - propData.classPnl[classCode].expense).toFixed(2)}</li>
            `).join('')}
          </ul>
        </div>
      `;
    }

    dashboardMetricsDiv.innerHTML = `
      <div class="metrics-card">
        <h3>Total Income: $${totalIncome.toFixed(2)}</h3>
      </div>
      <div class="metrics-card">
        <h3>Total Expenses: $${totalExpenses.toFixed(2)}</h3>
      </div>
      <div class="metrics-card">
        <h3>Net Profit/Loss: $${netProfitLoss.toFixed(2)}</h3>
      </div>
      ${propertyPnlHtml}
    `;
  };

  // Initial render calls
  await renderPropertyManagement();
  fetchAndRenderTransactions();
});
