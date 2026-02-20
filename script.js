document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('dateInput');
    const payeeInput = document.getElementById('payeeInput');
    const amountInput = document.getElementById('amountInput');

    const dateOutput = document.getElementById('dateOutput');
    const payeeOutput = document.getElementById('payeeOutput');
    const amountWordsOutput = document.getElementById('amountWordsOutput');
    const amountNumberOutput = document.getElementById('amountNumberOutput');
    const amountWordsPreview = document.getElementById('amountWordsPreview');
    const chequeNoInput = document.getElementById('chequeNoInput');
    const chequeNoOutput = document.getElementById('chequeNoOutput');

    const today = new Date();
    const formattedToday = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    dateInput.value = formattedToday;

    // --- Persistence Functions ---
    function saveCurrentForm() {
        const formData = {
            payee: payeeInput.value,
            amount: amountInput.value,
            date: dateInput.value,
            chequeNo: chequeNoInput.value,
            bank: bankSelect ? bankSelect.value : 'Default Template'
        };
        localStorage.setItem('chequeCurrentForm_proj10', JSON.stringify(formData));
    }

    function loadCurrentForm() {
        const saved = localStorage.getItem('chequeCurrentForm_proj10');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.payee !== undefined) payeeInput.value = data.payee;
            if (data.amount !== undefined) amountInput.value = data.amount;
            if (data.date !== undefined) dateInput.value = data.date;
            if (data.chequeNo !== undefined && chequeNoInput) chequeNoInput.value = data.chequeNo;

            // Trigger input events to update previews
            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
            if (chequeNoInput) chequeNoInput.dispatchEvent(new Event('input'));
        }
    }

    // Calendar Picker Logic
    const calendarBtn = document.getElementById('calendarBtn');
    const hiddenDatePicker = document.getElementById('hiddenDatePicker');

    if (calendarBtn && hiddenDatePicker) {
        calendarBtn.addEventListener('click', () => {
            // Try showPicker (modern browsers) or focus/click fallback
            if (hiddenDatePicker.showPicker) {
                hiddenDatePicker.showPicker();
            } else {
                hiddenDatePicker.focus();
                hiddenDatePicker.click();
            }
        });

        hiddenDatePicker.addEventListener('change', (e) => {
            if (e.target.value) {
                const parts = e.target.value.split('-'); // yyyy-mm-dd
                if (parts.length === 3) {
                    const newDate = `${parts[2]}/${parts[1]}/${parts[0]}`; // dd/mm/yyyy
                    dateInput.value = newDate;
                    // Trigger input event manually to update preview
                    dateInput.dispatchEvent(new Event('input'));
                }
            }
        });
    }

    // --- Advanced Layout Controls & Bank Profiles ---

    const dateSpacingInput = document.getElementById('dateSpacingInput');
    const designModeToggle = document.getElementById('designModeToggle');
    const bankSelect = document.getElementById('bankSelect');
    const chequeWidthInput = document.getElementById('chequeWidthInput');
    const chequeHeightInput = document.getElementById('chequeHeightInput');
    const chequeContainer = document.querySelector('.cheque-container');

    let currentSpacing = '8.5px';
    let selectedField = null;
    let currentBank = bankSelect ? bankSelect.value : 'Default Template';

    // Bank Selection Change
    if (bankSelect) {
        bankSelect.addEventListener('change', (e) => {
            currentBank = e.target.value;
            localStorage.setItem('chequeLastBank_proj10', currentBank); // Save bank selection
            loadPositions();
            if (dateSpacingInput) dateSpacingInput.value = parseFloat(currentSpacing);
            renderDate();
            saveCurrentForm(); // Save bank change too
        });
    }

    // Dimension Listeners
    if (chequeWidthInput && chequeHeightInput) {
        [chequeWidthInput, chequeHeightInput].forEach(inp => {
            inp.addEventListener('input', () => {
                chequeContainer.style.width = `${chequeWidthInput.value}in`;
                chequeContainer.style.height = `${chequeHeightInput.value}in`;
                savePositions();
            });
        });
    }

    // Toggle Design Mode
    function updateDesignMode() {
        const coordBox = document.getElementById('coordinateBox');
        if (designModeToggle.checked) {
            document.body.classList.add('design-mode');
            if (coordBox) {
                coordBox.style.display = 'block';
                updateCoordinateDisplay(); // Update immediately when turned on
            }
        } else {
            document.body.classList.remove('design-mode');
            if (coordBox) coordBox.style.display = 'none';
            if (selectedField) selectedField.classList.remove('selected');
            selectedField = null;
        }
        localStorage.setItem('chequeDesignMode_proj10', designModeToggle.checked);
    }
    designModeToggle.addEventListener('change', updateDesignMode);

    // Date Spacing Logic
    function renderDate() {
        const val = dateInput.value.replace(/[-/]/g, '');
        dateOutput.innerHTML = val.split('').map(char => `<span style="margin-right: ${currentSpacing}; display: inline-block;">${char}</span>`).join('');
    }

    if (dateSpacingInput) {
        dateSpacingInput.addEventListener('input', (e) => {
            currentSpacing = `${e.target.value}px`;
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) {
                dateSpacingValue.textContent = e.target.value;
            }
            renderDate();
            savePositions();
        });
    }

    dateInput.addEventListener('input', renderDate);

    if (chequeNoInput && chequeNoOutput) {
        chequeNoInput.addEventListener('input', () => {
            chequeNoOutput.textContent = chequeNoInput.value;
        });
    }

    // Tab Logic (Design Settings)
    const tabBtns = document.querySelectorAll('.tabs-header .tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            const targetEl = document.getElementById(target);
            if (targetEl) targetEl.classList.add('active');
        });
    });

    // Right Sidebar Tab Logic (Preview vs Reports)
    const rightTabBtns = document.querySelectorAll('.right-tab-btn');
    const rightTabPanes = document.querySelectorAll('.right-tab-pane');
    rightTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            rightTabBtns.forEach(b => b.classList.remove('active'));
            rightTabPanes.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Draggable & Selection Logic
    const fields = document.querySelectorAll('.cheque-field');

    fields.forEach(field => {
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        field.addEventListener('mousedown', (e) => {
            if (!designModeToggle.checked) return;

            if (selectedField && selectedField !== field) {
                selectedField.classList.remove('selected');
            }
            selectedField = field;
            field.classList.add('selected');

            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;

            const style = window.getComputedStyle(field);
            initialLeft = Math.round(parseFloat(style.left)) || 0;
            initialTop = Math.round(parseFloat(style.top)) || 0;

            updateCoordinateDisplay();
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            if (e.buttons !== 1) {
                isDragging = false;
                return;
            }

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            field.style.left = `${initialLeft + dx}px`;
            field.style.right = ''; // Clear right positioning when using left
            field.style.top = `${initialTop + dy}px`;
            updateCoordinateDisplay();
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                savePositions();
            }
        });
    });

    // Arrow Key Movement
    document.addEventListener('keydown', (e) => {
        if (!designModeToggle.checked || !selectedField) return;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }

        const style = window.getComputedStyle(selectedField);
        let left = Math.round(parseFloat(style.left)) || 0;
        let top = Math.round(parseFloat(style.top)) || 0;
        const shift = e.shiftKey ? 10 : 1;

        switch (e.key) {
            case 'ArrowLeft': left -= shift; break;
            case 'ArrowRight': left += shift; break;
            case 'ArrowUp': top -= shift; break;
            case 'ArrowDown': top += shift; break;
            default: return;
        }

        selectedField.style.left = `${left}px`;
        selectedField.style.right = ''; // Clear right positioning when using left
        selectedField.style.top = `${top}px`;
        updateCoordinateDisplay();
        savePositions();
    });

    function updateCoordinateDisplay() {
        const ids = ['dateOutput', 'payeeOutput', 'amountWordsOutput', 'amountNumberOutput'];

        ids.forEach(id => {
            const el = document.getElementById(id);
            const row = document.getElementById(`row-${id}`);
            if (!el || !row) return;

            const style = window.getComputedStyle(el);
            const top = el.style.top ? el.style.top : (style.top !== 'auto' ? Math.round(parseFloat(style.top)) + 'px' : '0px');
            const left = el.style.left ? el.style.left : (style.left !== 'auto' ? Math.round(parseFloat(style.left)) + 'px' : '0px');

            row.querySelector('.val-top').textContent = top;
            row.querySelector('.val-left').textContent = left;

            // Highlight active row
            if (selectedField && selectedField.id === id) {
                row.classList.add('active-row');
            } else {
                row.classList.remove('active-row');
            }
        });
    }

    // Coordinate Row Click Listeners
    document.addEventListener('click', (e) => {
        const row = e.target.closest('.coord-row');
        if (row && designModeToggle.checked) {
            const fldId = row.getAttribute('data-fld');
            const targetField = document.getElementById(fldId);
            if (targetField) {
                if (selectedField) selectedField.classList.remove('selected');
                selectedField = targetField;
                selectedField.classList.add('selected');
                updateCoordinateDisplay();
            }
        }
    });

    // Auto-save initial state after everything is loaded
    saveCurrentForm();

    // Add Auto-save listeners for all inputs
    [payeeInput, amountInput, dateInput, chequeNoInput].forEach(inp => {
        if (inp) {
            inp.addEventListener('input', saveCurrentForm);
        }
    });

    window.addEventListener('beforeunload', saveCurrentForm);

    function savePositions() {
        const data = {
            positions: {},
            dateSpacing: currentSpacing,
            chequeSize: {
                width: chequeWidthInput.value,
                height: chequeHeightInput.value
            }
        };

        document.querySelectorAll('.cheque-field').forEach(field => {
            const style = window.getComputedStyle(field);
            // Save Math.round() values to ensure no fraction 1px drift
            const leftVal = field.style.left || (style.left !== 'auto' ? Math.round(parseFloat(style.left)) + 'px' : '');
            const topVal = field.style.top || (style.top !== 'auto' ? Math.round(parseFloat(style.top)) + 'px' : '');

            data.positions[field.id] = {
                left: leftVal,
                top: topVal
            };
        });

        localStorage.setItem(`chequeData_proj10_${currentBank}`, JSON.stringify(data));
    }

    function loadPositions() {
        let savedJSON = localStorage.getItem(`chequeData_proj10_${currentBank}`);

        // If no data for specific bank, fallback to Default Template
        if (!savedJSON && currentBank !== 'Default Template') {
            savedJSON = localStorage.getItem(`chequeData_proj10_Default Template`);
        }

        if (savedJSON) {
            const saved = JSON.parse(savedJSON);
            const positions = saved.positions || saved;

            // Reset positions to CSS defaults before applying saved ones
            // This prevents "leakage" when switching banks
            document.querySelectorAll('.cheque-field').forEach(f => {
                f.style.left = '';
                f.style.top = '';
                f.style.right = '';
            });

            for (const id in positions) {
                const field = document.getElementById(id);
                if (field) {
                    field.style.left = positions[id].left;
                    field.style.right = ''; // Clear right positioning when using left
                    field.style.top = positions[id].top;
                }
            }

            currentSpacing = saved.dateSpacing || '8.5px';

            if (saved.chequeSize) {
                chequeWidthInput.value = saved.chequeSize.width;
                chequeHeightInput.value = saved.chequeSize.height;
                chequeContainer.style.width = `${saved.chequeSize.width}in`;
                chequeContainer.style.height = `${saved.chequeSize.height}in`;
            }

            // Update range input visual
            if (dateSpacingInput) dateSpacingInput.value = parseFloat(currentSpacing);
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) {
                dateSpacingValue.textContent = parseFloat(currentSpacing);
            }
        } else {
            // Hard defaults if even 'Default Template' doesn't exist
            currentSpacing = '8.5px';
            chequeWidthInput.value = '8.3';
            chequeHeightInput.value = '3.75';
            chequeContainer.style.width = '8.3in';
            chequeContainer.style.height = '3.75in';

            // Reset field positions to CSS defaults
            document.querySelectorAll('.cheque-field').forEach(f => {
                f.style.left = '';
                f.style.top = '';
                f.style.right = '';
            });

            if (dateSpacingInput) dateSpacingInput.value = 8.5;
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) {
                dateSpacingValue.textContent = '8.5';
            }
        }

        renderDate();
    }

    window.copyLayoutFromBank = function () {
        const sourceBankSelect = document.getElementById('cloneBankSelect');
        const sourceBank = sourceBankSelect ? sourceBankSelect.value : '';

        // Ensure currentBank is synced with the main dropdown
        if (bankSelect) currentBank = bankSelect.value;

        if (!sourceBank) {
            alert("Please select a bank to copy the layout FROM.");
            return;
        }

        if (sourceBank === currentBank) {
            alert("Source and target banks are the same.");
            return;
        }

        let sourceDataJSON = localStorage.getItem(`chequeData_proj10_${sourceBank}`);

        // Fallback to Default Template if source has no custom data
        if (!sourceDataJSON && sourceBank !== 'Default Template') {
            sourceDataJSON = localStorage.getItem(`chequeData_proj10_Default Template`);
        }

        if (!sourceDataJSON) {
            alert(`No layout data found for "${sourceBank}". Please customize and save that bank's layout first.`);
            return;
        }

        if (confirm(`Are you sure you want to PULL (Copy FROM) the layout of "${sourceBank}" into your CURRENT bank "${currentBank}"?\n\nThis will OVERWRITE your current settings for "${currentBank}".`)) {
            localStorage.setItem(`chequeData_proj10_${currentBank}`, sourceDataJSON);
            loadPositions();
            if (sourceBankSelect) sourceBankSelect.value = '';
            alert(`Successfully copied layout from "${sourceBank}" to "${currentBank}".`);
        }
    };

    window.copyLayoutToBank = function () {
        const targetBankSelect = document.getElementById('cloneBankSelect');
        const targetBank = targetBankSelect ? targetBankSelect.value : '';

        // Ensure currentBank is synced with the main dropdown
        if (bankSelect) currentBank = bankSelect.value;

        if (!targetBank) {
            alert("Please select a target bank to copy the layout TO.");
            return;
        }

        if (targetBank === currentBank) {
            alert("Target and source banks are the same.");
            return;
        }

        // Get current bank data
        let currentDataJSON = localStorage.getItem(`chequeData_proj10_${currentBank}`);

        if (!currentDataJSON) {
            // If no custom data, create a snapshot of current settings
            const positions = {};
            document.querySelectorAll('.cheque-field').forEach(f => {
                positions[f.id] = {
                    left: f.style.left,
                    top: f.style.top
                };
            });
            const layoutData = {
                positions,
                dateSpacing: currentSpacing,
                width: chequeWidthInput ? chequeWidthInput.value : '8.3',
                height: chequeHeightInput ? chequeHeightInput.value : '3.75'
            };
            currentDataJSON = JSON.stringify(layoutData);
        }

        if (confirm(`Are you sure you want to PUSH (Copy TO) your current layout of "${currentBank}" to "${targetBank}"?\n\nThis will OVERWRITE all settings for "${targetBank}".`)) {
            localStorage.setItem(`chequeData_proj10_${targetBank}`, currentDataJSON);
            if (targetBankSelect) targetBankSelect.value = '';
            alert(`Successfully pushed current layout from "${currentBank}" to "${targetBank}".`);
        }
    };

    window.propagateLayoutToAll = function () {
        // First ensure the current settings are saved
        savePositions();

        const currentDataJSON = localStorage.getItem(`chequeData_proj10_${currentBank}`);
        if (!currentDataJSON) {
            alert("No custom settings found for the current bank to propagate. Please adjust some settings first.");
            return;
        }

        if (confirm(`🚀 WARNING: This will apply your CURRENT layout (Positions, Date Spacing, and Cheque Size) to ALL OTHER banks. Any existing custom layouts for other banks will be overwritten. Continue?`)) {
            const allBanks = Array.from(bankSelect.options).map(opt => opt.value).filter(val => val !== currentBank);

            allBanks.forEach(bank => {
                localStorage.setItem(`chequeData_proj10_${bank}`, currentDataJSON);
            });

            alert(`Success! Selected layout from "${currentBank}" has been applied to all other banks. Your settings will now "remain" as you switch between banks.`);
        }
    };

    window.resetCurrentBankLayout = function () {
        if (confirm(`Are you sure you want to reset "${currentBank}" to its default layout? This will remove all custom positions, spacing, and size settings for this specific bank.`)) {
            localStorage.removeItem(`chequeData_proj10_${currentBank}`);
            loadPositions();
            alert(`"${currentBank}" has been reset to default values.`);
        }
    };

    // --- Records & Reset Logic ---
    let editingId = null;

    window.saveEntry = function () {
        const payee = payeeInput.value;
        const amount = amountInput.value;
        const date = dateInput.value;
        const chequeNo = chequeNoInput.value;
        const bank = bankSelect ? bankSelect.value : 'N/A';

        if (!payee || !amount || !date) {
            alert("Please fill in Payee Name, Amount, and Date before saving.");
            return;
        }

        const records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');

        if (editingId) {
            // Update existing
            const index = records.findIndex(r => r.id === editingId);
            if (index !== -1) {
                records[index] = { ...records[index], payee, amount, date, bank, chequeNo };
                alert("Entry updated successfully!");
            }
            editingId = null;
            document.querySelector('.save-btn').textContent = "Save Entry";
        } else {
            // Create new
            const newRecord = {
                id: Date.now(),
                payee,
                amount,
                date,
                bank,
                chequeNo
            };
            records.unshift(newRecord);
            alert("Entry saved successfully!");
        }

        localStorage.setItem('chequeRecords_proj10', JSON.stringify(records));
        renderRecords();

        // After saving entry, clear the current form state so it's fresh for next time
        // or keep it? User might want it to remain. Usually after Save Entry, it remains.
        // We'll keep it for now as per current UX, but ensure it's saved.
        saveCurrentForm();
    };

    window.editRecord = function (id) {
        const records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
        const record = records.find(r => r.id === id);

        if (record) {
            editingId = id;
            payeeInput.value = record.payee;
            amountInput.value = record.amount;
            dateInput.value = record.date;
            if (chequeNoInput) chequeNoInput.value = record.chequeNo || '';
            if (bankSelect) {
                bankSelect.value = record.bank;
                // Trigger change to load bank-specific layout
                bankSelect.dispatchEvent(new Event('change'));
            }

            // Trigger preview updates
            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
            if (chequeNoInput) chequeNoInput.dispatchEvent(new Event('input'));

            // UI feedback
            document.querySelector('.save-btn').textContent = "Update Entry";
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    window.resetForm = function () {
        if (confirm("Are you sure you want to clear the form?")) {
            payeeInput.value = '';
            amountInput.value = '';
            if (chequeNoInput) chequeNoInput.value = '';
            const today = new Date();
            const formattedToday = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
            dateInput.value = formattedToday;

            // Reset outputs
            payeeOutput.textContent = '';
            amountWordsOutput.textContent = '';
            amountNumberOutput.textContent = '';
            if (chequeNoOutput) chequeNoOutput.textContent = '';
            amountWordsPreview.textContent = 'Zero Only';
            renderDate();

            editingId = null;
            document.querySelector('.save-btn').textContent = "Save Entry";

            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
            if (chequeNoInput) chequeNoInput.dispatchEvent(new Event('input'));
        }
    };

    window.deleteRecord = function (id) {
        if (confirm("Delete this record?")) {
            let records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
            records = records.filter(r => r.id !== id);
            localStorage.setItem('chequeRecords_proj10', JSON.stringify(records));
            if (editingId === id) {
                editingId = null;
                document.querySelector('.save-btn').textContent = "Save Entry";
            }
            renderRecords();
        }
    };

    function renderRecords() {
        const tableBody = document.getElementById('historyBody');
        const bankFilter = document.getElementById('reportBankFilter');
        const searchTerm = document.getElementById('reportSearch') ? document.getElementById('reportSearch').value.toLowerCase() : '';
        const selectedBank = bankFilter ? bankFilter.value : 'All';

        if (!tableBody) return;

        let allRecords = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');

        // Auto-populate bank filter dynamically based on actual records
        if (bankFilter) {
            const currentSelectedFilter = bankFilter.value;
            // Keep "All" and rebuild other options
            bankFilter.innerHTML = '<option value="All">All Banks</option>';
            const uniqueBanks = [...new Set(allRecords.map(r => r.bank))].sort();
            uniqueBanks.forEach(bank => {
                const opt = document.createElement('option');
                opt.value = bank;
                opt.textContent = bank;
                bankFilter.appendChild(opt);
            });
            // Try to restore previous selection if it still exists
            if (currentSelectedFilter !== 'All' && uniqueBanks.includes(currentSelectedFilter)) {
                bankFilter.value = currentSelectedFilter;
            }
        }

        const fromDateInput = document.getElementById('reportFromDate');
        const toDateInput = document.getElementById('reportToDate');

        let fromDate = null;
        if (fromDateInput && fromDateInput.value) {
            const [y, m, d] = fromDateInput.value.split('-').map(Number);
            fromDate = new Date(y, m - 1, d);
        }

        let toDate = null;
        if (toDateInput && toDateInput.value) {
            const [y, m, d] = toDateInput.value.split('-').map(Number);
            toDate = new Date(y, m - 1, d);
        }

        // Filtering logic
        let records = allRecords.filter(r => {
            const matchesBank = selectedBank === 'All' || r.bank === selectedBank;
            const matchesSearch = r.payee.toLowerCase().includes(searchTerm) ||
                (r.chequeNo && r.chequeNo.toLowerCase().includes(searchTerm));

            // Check Date Range
            let matchesDate = true;
            if (fromDate || toDate) {
                // Handle both - and / for backwards compatibility
                const dateParts = r.date.split(/[-/]/).map(Number);
                if (dateParts.length === 3) {
                    const [rd, rm, ry] = dateParts;
                    const recordDate = new Date(ry, rm - 1, rd);

                    if (fromDate) {
                        if (recordDate < fromDate) matchesDate = false;
                    }
                    if (toDate) {
                        if (recordDate > toDate) matchesDate = false;
                    }
                }
            }

            return matchesBank && matchesSearch && matchesDate;
        });

        // Sort by date (Oldest to Latest)
        records.sort((a, b) => {
            const partsA = a.date.split(/[-/]/).map(Number);
            const partsB = b.date.split(/[-/]/).map(Number);
            const dateA = new Date(partsA[2], partsA[1] - 1, partsA[0]);
            const dateB = new Date(partsB[2], partsB[1] - 1, partsB[0]);
            return dateA - dateB;
        });

        // Bank-wise summary calculation (always based on ALL records or filtered?)
        // Usually summary should reflect the current report view
        const bankWiseTotals = {};
        records.forEach(r => {
            if (!bankWiseTotals[r.bank]) {
                bankWiseTotals[r.bank] = { count: 0, total: 0 };
            }
            bankWiseTotals[r.bank].count++;
            bankWiseTotals[r.bank].total += parseFloat(r.amount) || 0;
        });

        const bankWiseBody = document.getElementById('bankWiseBody');
        const bankWiseFoot = document.getElementById('bankWiseFoot');

        let bankWiseGrandTotal = 0;
        let bankWiseGrandCount = 0;

        if (bankWiseBody) {
            bankWiseBody.innerHTML = Object.keys(bankWiseTotals).sort().map(bank => {
                bankWiseGrandTotal += bankWiseTotals[bank].total;
                bankWiseGrandCount += bankWiseTotals[bank].count;
                return `
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${bank}</strong></td>
                    <td style="padding: 8px; border-bottom: 1px solid #eee;">${bankWiseTotals[bank].count}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #eee;">₹${bankWiseTotals[bank].total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
            `;
            }).join('');
        }

        if (bankWiseFoot) {
            bankWiseFoot.innerHTML = `
                <tr style="background: #f0f7ff; font-weight: bold; border-top: 2px solid #007bff;">
                    <td style="padding: 8px;">GRAND TOTAL</td>
                    <td style="padding: 8px;">${bankWiseGrandCount}</td>
                    <td style="padding: 8px;">₹${bankWiseGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
            `;
        }

        const historyFoot = document.getElementById('historyFoot');
        let historyGrandTotal = 0;

        tableBody.innerHTML = records.map(record => {
            historyGrandTotal += (parseFloat(record.amount) || 0);
            // Normalize date for display to use / even if stored with -
            const displayDate = record.date.replace(/-/g, '/');
            return `
            <tr>
                <td>${displayDate}</td>
                <td>${record.bank}</td>
                <td>${record.chequeNo || '-'}</td>
                <td>${record.payee}</td>
                <td>₹${(parseFloat(record.amount) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="no-print">
                    <button onclick="editRecord(${record.id})" class="edit-btn">Edit</button>
                    <button onclick="deleteRecord(${record.id})" class="delete-btn">Delete</button>
                </td>
            </tr>
        `;
        }).join('');

        if (historyFoot) {
            historyFoot.innerHTML = `
                <tr style="background: #f8f9fa; font-weight: bold; border-top: 2px solid #ddd;">
                    <td colspan="4" style="text-align: right; padding: 12px;">GRAND TOTAL (${records.length} Entries):</td>
                    <td style="padding: 12px;">₹${historyGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td class="no-print"></td>
                </tr>
            `;
        }

        const reportSummaryStats = document.getElementById('reportSummaryStats');
        if (reportSummaryStats) {
            let periodText = "All Time";
            if (fromDateInput.value || toDateInput.value) {
                const fromDisp = fromDateInput.value ? fromDateInput.value.split('-').reverse().join('/') : '...';
                const toDisp = toDateInput.value ? toDateInput.value.split('-').reverse().join('/') : '...';
                periodText = `${fromDisp} to ${toDisp}`;
            }

            reportSummaryStats.innerHTML = `
                <div style="font-size: 1.1rem; color: #333;"><strong>Period:</strong> <span style="color: #666; font-weight: 600;">${periodText}</span></div>
                <div style="font-size: 1.1rem; color: #333;"><strong>Total Entries:</strong> <span style="color: #007bff; font-weight: 800;">${records.length}</span></div>
                <div style="font-size: 1.1rem; color: #333;"><strong>Grand Total:</strong> <span style="color: #28a745; font-weight: 800;">₹${historyGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
            `;
        }
    }

    // Add event listeners for filters
    const reportSearch = document.getElementById('reportSearch');
    const reportBankFilter = document.getElementById('reportBankFilter');
    const reportFromDate = document.getElementById('reportFromDate');
    const reportToDate = document.getElementById('reportToDate');

    if (reportSearch) reportSearch.addEventListener('input', renderRecords);
    if (reportBankFilter) reportBankFilter.addEventListener('change', renderRecords);
    if (reportFromDate) reportFromDate.addEventListener('change', renderRecords);
    if (reportToDate) reportToDate.addEventListener('change', renderRecords);

    window.exportFullBackup = function () {
        const backupData = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.includes('proj10')) {
                backupData[key] = localStorage.getItem(key);
            }
        }

        if (Object.keys(backupData).length === 0) {
            alert("No data found to backup!");
            return;
        }

        const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cheque_printer_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    window.importFullBackup = function () {
        const fileInput = document.getElementById('importFileInput');
        const file = fileInput.files[0];
        if (!file) {
            alert("Please select a JSON file first.");
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const data = JSON.parse(e.target.result);
                if (confirm("This will overwrite your current settings and entries. Continue?")) {
                    Object.keys(data).forEach(key => {
                        localStorage.setItem(key, data[key]);
                    });
                    alert("Data restored successfully! The page will now reload.");
                    location.reload();
                }
            } catch (err) {
                alert("Invalid backup file: " + err.message);
            }
        };
        reader.readAsText(file);
    };

    window.printFullReport = function () {
        document.body.classList.add('print-full-report');
        window.print();
        document.body.classList.remove('print-full-report');
    };

    window.printSummaryOnly = function () {
        document.body.classList.add('print-summary-only');
        window.print();
        document.body.classList.remove('print-summary-only');
    };

    // Override default print button behavior if needed, or simply ensure it prints cheque
    const originalPrintBtn = document.querySelector('.print-btn');
    if (originalPrintBtn) {
        originalPrintBtn.onclick = function () {
            document.body.classList.add('print-cheque');
            window.print();
            document.body.classList.remove('print-cheque');
        };
    }

    window.exportReportCSV = function () {
        const records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
        records.sort((a, b) => {
            const dateA = new Date(a.date.split('-').reverse().join('-'));
            const dateB = new Date(b.date.split('-').reverse().join('-'));
            return dateA - dateB;
        });

        const bankWiseTotals = {};
        records.forEach(r => {
            if (!bankWiseTotals[r.bank]) {
                bankWiseTotals[r.bank] = { count: 0, total: 0 };
            }
            bankWiseTotals[r.bank].count++;
            bankWiseTotals[r.bank].total += parseFloat(r.amount) || 0;
        });

        let csv = 'BANK-WISE SUMMARY\n';
        csv += 'Bank Name,Count,Total Amount\n';
        Object.keys(bankWiseTotals).sort().forEach(bank => {
            csv += `${bank},${bankWiseTotals[bank].count},${bankWiseTotals[bank].total}\n`;
        });
        csv += '\n\n';

        csv += 'DETAILED REPORT\n';
        csv += 'Date,Bank,Payee,Amount\n';
        records.forEach(r => {
            csv += `${r.date},${r.bank},"${r.payee}",${r.amount}\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `cheque_report_proj10_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // --- Native Print (Ctrl+P) Handling ---
    window.addEventListener('beforeprint', () => {
        // specific print classes not already added by buttons?
        if (!document.body.classList.contains('print-cheque') &&
            !document.body.classList.contains('print-full-report') &&
            !document.body.classList.contains('print-summary-only')) {

            // Check which right-tab is active
            const previewTab = document.getElementById('previewTab');
            const reportTab = document.getElementById('reportTab');

            if (previewTab && previewTab.classList.contains('active')) {
                document.body.classList.add('print-cheque');
            } else if (reportTab && reportTab.classList.contains('active')) {
                // For reports, maybe default to full report or summary? 
                // Let's default to full report for Ctrl+P on report tab
                document.body.classList.add('print-full-report');
            }
        }
    });

    window.addEventListener('afterprint', () => {
        // Clean up classes added by Ctrl+P logic
        // (We don't want to remove them if they were added by a specific button click 
        // that hasn't finished, but usually afterprint fires for both)
        // For simplicity, we can remove them if we are sure we want to reset state.
        document.body.classList.remove('print-cheque');
        document.body.classList.remove('print-full-report');
        document.body.classList.remove('print-summary-only');
    });

    // Initialize Records Table
    renderRecords();


    // Payee & Amount listeners
    payeeInput.addEventListener('input', (e) => {
        const cursorP = e.target.selectionStart;
        let val = e.target.value;

        // Capitalize first letter of each word (Title Case)
        val = val.split(' ').map(word => {
            if (word.length > 0) {
                return word.charAt(0).toUpperCase() + word.slice(1);
            }
            return word;
        }).join(' ');

        e.target.value = val;
        e.target.setSelectionRange(cursorP, cursorP);
        payeeOutput.textContent = val;
    });

    amountInput.addEventListener('input', (e) => {
        const amount = parseFloat(e.target.value);
        if (!isNaN(amount)) {
            amountNumberOutput.textContent = `${amount.toLocaleString('en-IN')}/-`;
            const words = convertNumberToWords(amount);
            amountWordsOutput.textContent = `${words} Only`;
            amountWordsPreview.textContent = `${words} Only`;
        } else {
            amountNumberOutput.textContent = '';
            amountWordsOutput.textContent = '';
            amountWordsPreview.textContent = '';
        }
    });

    // --- FINAL INITIALIZATION SEQUENCE ---
    // Perform this AFTER all event listeners are registered

    // 1. Restore the last used bank selection
    const lastBankStored = localStorage.getItem('chequeLastBank_proj10');
    if (lastBankStored && bankSelect) {
        const optionExists = Array.from(bankSelect.options).some(opt => opt.value === lastBankStored);
        if (optionExists) {
            bankSelect.value = lastBankStored;
            currentBank = lastBankStored;
        }
    }

    // 2. Load positions and form data (this triggers 'input' events)
    loadPositions();
    loadCurrentForm();

    // 3. Restore Design Mode state and update UI
    const savedDesignMode = localStorage.getItem('chequeDesignMode_proj10');
    if (savedDesignMode === 'true' && designModeToggle) {
        designModeToggle.checked = true;
    }
    updateDesignMode();

    // 4. Render reports if any
    renderRecords();
});

function convertNumberToWords(amount) {
    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    if (amount === 0) return 'Zero';

    function convertGroup(n) {
        let str = '';
        if (n >= 100) {
            str += units[Math.floor(n / 100)] + ' Hundred ';
            n %= 100;
        }
        if (n >= 20) {
            str += tens[Math.floor(n / 10)] + ' ';
            n %= 10;
        }
        if (n >= 10) {
            str += teens[n - 10] + ' ';
            n = 0;
        }
        if (n > 0) {
            str += units[n] + ' ';
        }
        return str.trim();
    }

    let words = '';

    // Crore
    if (amount >= 10000000) {
        words += convertGroup(Math.floor(amount / 10000000)) + ' Crore ';
        amount %= 10000000;
    }

    // Lakh
    if (amount >= 100000) {
        words += convertGroup(Math.floor(amount / 100000)) + ' Lakh ';
        amount %= 100000;
    }

    // Thousand
    if (amount >= 1000) {
        words += convertGroup(Math.floor(amount / 1000)) + ' Thousand ';
        amount %= 1000;
    }

    // Remaining hundreds/tens/units
    if (amount > 0) {
        words += convertGroup(amount);
    }

    return words.trim();
}
