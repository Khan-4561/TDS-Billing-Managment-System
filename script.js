 
        // ============================================================
        // PASSWORD PROTECTION — always shows on page load
        // ============================================================
        const CORRECT_PASSWORD = 'tabedar124';

        const passwordOverlay = document.getElementById('passwordOverlay');
        const passwordInput = document.getElementById('passwordInput');
        const passwordBtn = document.getElementById('passwordBtn');
        const passwordError = document.getElementById('passwordError');
        const mainContent = document.getElementById('mainContent');
        const sidebar = document.getElementById('sidebar');

        // Always show password overlay on page load (no localStorage persistence)
        // This ensures the password prompt appears every time the system is opened.
        function showPasswordOverlay() {
            document.body.style.overflow = 'hidden';
            mainContent.style.visibility = 'hidden';
            sidebar.style.visibility = 'hidden';
            passwordOverlay.classList.remove('hidden');
            passwordInput.value = '';
            passwordError.textContent = '';
            setTimeout(() => passwordInput.focus(), 100);
        }

        function hidePasswordOverlay() {
            passwordOverlay.classList.add('hidden');
            document.body.style.overflow = '';
            mainContent.style.visibility = 'visible';
            sidebar.style.visibility = 'visible';
            renderAll();
            renderShopAll();
            renderRidesAll();
            showToast('Access granted. Welcome to TDS Management System!', 'success');
        }

        function unlockSystem() {
            const entered = passwordInput.value;
            if (entered === CORRECT_PASSWORD) {
                hidePasswordOverlay();
            } else {
                passwordError.textContent = '❌ Incorrect password. Please try again.';
                passwordInput.value = '';
                passwordInput.focus();
                passwordInput.style.borderColor = '#c72a2a';
                setTimeout(() => passwordInput.style.borderColor = '', 800);
            }
        }

        passwordBtn.addEventListener('click', unlockSystem);
        passwordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                unlockSystem();
            }
        });

        // Show password overlay immediately on page load
        showPasswordOverlay();

        // Logout function — shows password overlay again
        function logoutSystem() {
            if (confirm('Are you sure you want to logout?')) {
                showPasswordOverlay();
                showToast('Logged out successfully.', 'info');
            }
        }

        // ============================================================
        // RIDER SYSTEM
        // ============================================================
        let riders = [];
        let nextId = 1;
        let editingId = null;

        const $ = id => document.getElementById(id);
        const riderName = $('riderName');
        const orderAmount = $('orderAmount');
        const distance = $('distance');
        const riderPercentage = $('riderPercentage');
        const riderAmountField = $('riderAmount');
        const totalAmountField = $('totalAmount');
        const editId = $('editId');
        const formSubmitBtn = $('formSubmitBtn');
        const riderFormTitle = $('riderFormTitle');
        const riderTableBody = $('riderTableBody');
        const riderTableFoot = $('riderTableFoot');
        const riderCountBadge = $('riderCountBadge');
        const dashTotalOrders = $('dashTotalOrders');
        const dashTotalAmount = $('dashTotalAmount');
        const dashCompanyProfit = $('dashCompanyProfit');
        const dashShopCount = $('dashShopCount');
        const sumRiderAmt = $('sumRiderAmt');
        const sumTotalAmt = $('sumTotalAmt');

        const STORAGE_KEY = 'tds_riders';
        const NEXT_ID_KEY = 'tds_next_id';
        const SHOP_STORAGE_KEY = 'tds_shop_entries';
        const SHOP_NEXT_ID_KEY = 'tds_shop_next_id';
        const RIDES_STORAGE_KEY = 'tds_rides_entries_v3';
        const RIDES_NEXT_ID_KEY = 'tds_rides_next_id_v3';

        // ============================================================
        // SHOP SYSTEM
        // ============================================================
        let shopEntries = [];
        let shopNextId = 1;
        let shopEditingId = null;
        let currentReportPeriod = 'daily';

        const shopName = $('shopName');
        const productCategory = $('productCategory');
        const productPrice = $('productPrice');
        const discountPercentage = $('discountPercentage');
        const discountAmountField = $('discountAmount');
        const finalTotalField = $('finalTotal');
        const shopEditId = $('shopEditId');
        const shopSubmitBtn = $('shopSubmitBtn');
        const shopFormTitle = $('shopFormTitle');
        const shopTableBody = $('shopTableBody');
        const shopTableFoot = $('shopTableFoot');
        const shopCountBadge = $('shopCountBadge');
        const shopTotalEntries = $('shopTotalEntries');
        const shopTotalRevenue = $('shopTotalRevenue');
        const shopTotalDiscount = $('shopTotalDiscount');
        const shopUniqueShops = $('shopUniqueShops');
        const shopSumDiscount = $('shopSumDiscount');
        const shopSumFinal = $('shopSumFinal');
        const reportTableBody = $('reportTableBody');
        const reportEntries = $('reportEntries');
        const reportRevenue = $('reportRevenue');
        const reportDiscount = $('reportDiscount');
        const reportNet = $('reportNet');
        const reportUniqueShops = $('reportUniqueShops');
        const reportPeriodBadge = $('reportPeriodBadge');

        // ============================================================
        // RIDES SYSTEM
        // ============================================================
        let rides = [];
        let ridesNextId = 1;
        let ridesEditingId = null;

        const rideTypeSelect = $('rideTypeSelect');
        const rideCustomerName = $('rideCustomerName');
        const ridePickup = $('ridePickup');
        const rideDrop = $('rideDrop');
        const rideDistance = $('rideDistance');
        const rideTotalAmount = $('rideTotalAmount');
        const rideRiderPercent = $('rideRiderPercent');
        const rideRiderAmt = $('rideRiderAmt');
        const rideStatus = $('rideStatus');
        const rideDateTime = $('rideDateTime');
        const rideDriver = $('rideDriver');
        const ridesEditId = $('ridesEditId');
        const ridesSubmitBtn = $('ridesSubmitBtn');
        const ridesFormTitle = $('ridesFormTitle');
        const ridesTableBody = $('ridesTableBody');
        const ridesTableFoot = $('ridesTableFoot');
        const ridesCountBadge = $('ridesCountBadge');
        const ridesTotal = $('ridesTotal');
        const ridesTotalFare = $('ridesTotalFare');
        const ridesTotalRiderAmt = $('ridesTotalRiderAmt');
        const ridesTotalProfit = $('ridesTotalProfit');
        const ridesSumTotal = $('ridesSumTotal');
        const ridesSumRiderAmt = $('ridesSumRiderAmt');
        const dashTotalRides = $('dashTotalRides');

        // ============================================================
        // LOAD / SAVE (Rider)
        // ============================================================
        function loadFromStorage() {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                try {
                    riders = JSON.parse(stored);
                    riders = riders.map(r => ({ ...r, riderAmount: r.riderAmount || 0, totalAmount: r.totalAmount || 0 }));
                } catch (e) { riders = []; }
            } else { riders = []; }
            const storedNext = localStorage.getItem(NEXT_ID_KEY);
            nextId = storedNext ? parseInt(storedNext, 10) || 1 : 1;
        }

        function saveToStorage() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(riders));
            localStorage.setItem(NEXT_ID_KEY, String(nextId));
        }

        // ============================================================
        // LOAD / SAVE (Shop)
        // ============================================================
        function loadShopFromStorage() {
            const stored = localStorage.getItem(SHOP_STORAGE_KEY);
            if (stored) {
                try {
                    shopEntries = JSON.parse(stored);
                    shopEntries = shopEntries.map(s => ({ ...s, discountAmount: s.discountAmount || 0, finalTotal: s
                            .finalTotal || 0 }));
                } catch (e) { shopEntries = []; }
            } else { shopEntries = []; }
            const storedNext = localStorage.getItem(SHOP_NEXT_ID_KEY);
            shopNextId = storedNext ? parseInt(storedNext, 10) || 1 : 1;
        }

        function saveShopToStorage() {
            localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(shopEntries));
            localStorage.setItem(SHOP_NEXT_ID_KEY, String(shopNextId));
        }

        // ============================================================
        // LOAD / SAVE (Rides)
        // ============================================================
        function loadRidesFromStorage() {
            const stored = localStorage.getItem(RIDES_STORAGE_KEY);
            if (stored) {
                try {
                    rides = JSON.parse(stored);
                    rides = rides.map(r => ({
                        ...r,
                        rideType: r.rideType || '',
                        totalAmount: r.totalAmount || 0,
                        riderPercent: r.riderPercent || 0,
                        riderAmount: r.riderAmount || 0,
                        distance: r.distance || 0,
                    }));
                } catch (e) { rides = []; }
            } else { rides = []; }
            const storedNext = localStorage.getItem(RIDES_NEXT_ID_KEY);
            ridesNextId = storedNext ? parseInt(storedNext, 10) || 1 : 1;
        }

        function saveRidesToStorage() {
            localStorage.setItem(RIDES_STORAGE_KEY, JSON.stringify(rides));
            localStorage.setItem(RIDES_NEXT_ID_KEY, String(ridesNextId));
        }

        // ============================================================
        // SHOP AUTO-CALCULATE
        // ============================================================
        function calcShopFields() {
            const price = parseFloat(productPrice.value) || 0;
            const discPct = parseFloat(discountPercentage.value) || 0;
            const discAmt = (price * discPct) / 100;
            const finalAmt = price - discAmt;
            discountAmountField.value = 'Rs ' + discAmt.toFixed(2);
            finalTotalField.value = 'Rs ' + finalAmt.toFixed(2);
        }
        productPrice.addEventListener('input', calcShopFields);
        discountPercentage.addEventListener('input', calcShopFields);

        // ============================================================
        // SHOP CRUD
        // ============================================================
        function resetShopForm() {
            document.getElementById('shopForm').reset();
            discountAmountField.value = 'Rs 0.00';
            finalTotalField.value = 'Rs 0.00';
            shopEditId.value = '';
            shopEditingId = null;
            shopSubmitBtn.innerHTML = '💾 Add Entry';
            shopFormTitle.textContent = 'Add New Shop Entry';
        }

        function saveShopEntry(e) {
            e.preventDefault();
            const name = shopName.value.trim();
            const cat = productCategory.value;
            const price = parseFloat(productPrice.value) || 0;
            const discPct = parseFloat(discountPercentage.value) || 0;
            const discAmt = (price * discPct) / 100;
            const finalAmt = price - discAmt;
            if (!name) { showToast('Please enter shop name', 'warning'); return; }
            if (!cat) { showToast('Please select a product category', 'warning'); return; }
            if (price <= 0) { showToast('Product price must be > 0', 'warning'); return; }
            if (discPct < 0 || discPct > 100) { showToast('Discount must be between 0 and 100', 'warning'); return; }
            const editIdVal = shopEditId.value;
            if (editIdVal) {
                const idx = shopEntries.findIndex(s => s.id === parseInt(editIdVal));
                if (idx !== -1) {
                    shopEntries[idx] = { ...shopEntries[idx], shopName: name, category: cat, productPrice: price,
                        discountPercentage: discPct, discountAmount: discAmt, finalTotal: finalAmt, date: new Date()
                            .toISOString() };
                    showToast('Shop entry updated!', 'success');
                }
                resetShopForm();
            } else {
                shopEntries.push({ id: shopNextId++, shopName: name, category: cat, productPrice: price,
                    discountPercentage: discPct, discountAmount: discAmt, finalTotal: finalAmt, date: new Date()
                    .toISOString() });
                showToast('Shop entry added!', 'success');
                resetShopForm();
            }
            saveShopToStorage();
            renderShopAll();
            renderDashboard();
        }

        function deleteShopEntry(id) {
            if (!confirm('Delete this shop entry?')) return;
            shopEntries = shopEntries.filter(s => s.id !== id);
            saveShopToStorage();
            renderShopAll();
            renderDashboard();
            showToast('Shop entry deleted.', 'info');
        }

        function editShopEntry(id) {
            const entry = shopEntries.find(s => s.id === id);
            if (!entry) return;
            shopName.value = entry.shopName;
            productCategory.value = entry.category;
            productPrice.value = entry.productPrice;
            discountPercentage.value = entry.discountPercentage;
            calcShopFields();
            shopEditId.value = entry.id;
            shopEditingId = entry.id;
            shopSubmitBtn.innerHTML = '✏️ Update Entry';
            shopFormTitle.textContent = 'Edit Shop Entry';
            document.querySelector('.shop-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
            shopName.focus();
        }

        function clearAllShop() {
            if (shopEntries.length === 0) { showToast('No entries to clear', 'info'); return; }
            if (!confirm('Delete ALL shop entries? This cannot be undone!')) return;
            shopEntries = [];
            saveShopToStorage();
            renderShopAll();
            renderDashboard();
            showToast('All shop entries cleared.', 'info');
        }

        // ============================================================
        // SHOP RENDER
        // ============================================================
        function renderShopTable() {
            if (shopEntries.length === 0) {
                shopTableBody.innerHTML =
                    `<tr><td colspan="9" class="empty-state"><span class="empty-icon">🚫</span><p>No shop entries yet</p></td></tr>`;
                shopTableFoot.style.display = 'none';
                return;
            }
            let html = '';
            let sumDisc = 0,
                sumFinal = 0;
            const sorted = [...shopEntries].reverse();
            sorted.forEach((s, i) => {
                sumDisc += s.discountAmount;
                sumFinal += s.finalTotal;
                const dateStr = new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short',
                    year: 'numeric' });
                html += `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${s.shopName}</strong></td>
                                <td><span class="category-badge">${s.category}</span></td>
                                <td>Rs${s.productPrice.toFixed(2)}</td>
                                <td>${s.discountPercentage.toFixed(1)}%</td>
                                <td>Rs${s.discountAmount.toFixed(2)}</td>
                                <td>Rs${s.finalTotal.toFixed(2)}</td>
                                <td>${dateStr}</td>
                                <td style="text-align:center;white-space:nowrap;">
                                    <button class="action-btn" onclick="editShopEntry(${s.id})" title="Edit">✏️</button>
                                    <button class="action-btn danger" onclick="deleteShopEntry(${s.id})" title="Delete">🗑️</button>
                                </td>
                            </tr>
                        `;
            });
            shopTableBody.innerHTML = html;
            shopTableFoot.style.display = 'table-footer-group';
            shopSumDiscount.textContent = 'Rs' + sumDisc.toFixed(2);
            shopSumFinal.textContent = 'Rs' + sumFinal.toFixed(2);
        }

        function renderShopStats() {
            const count = shopEntries.length;
            const revenue = shopEntries.reduce((s, e) => s + e.productPrice, 0);
            const discount = shopEntries.reduce((s, e) => s + e.discountAmount, 0);
            const uniqueShops = new Set(shopEntries.map(e => e.shopName)).size;
            shopTotalEntries.textContent = count;
            shopTotalRevenue.textContent = 'Rs' + revenue.toFixed(2);
            shopTotalDiscount.textContent = 'Rs' + discount.toFixed(2);
            shopUniqueShops.textContent = uniqueShops;
            shopCountBadge.textContent = count + ' entry' + (count !== 1 ? 's' : '');
        }

        function renderShopAll() {
            renderShopTable();
            renderShopStats();
            renderReport(currentReportPeriod);
        }

        // ============================================================
        // SHOP REPORTS
        // ============================================================
        function getDateRange(period) {
            const now = new Date();
            let start = new Date(now),
                end = new Date(now);
            if (period === 'daily') {
                start.setHours(0, 0, 0, 0);
                end.setHours(23, 59, 59, 999);
            } else if (period === 'weekly') {
                const day = now.getDay();
                const diff = now.getDate() - day + (day === 0 ? -6 : 1);
                start = new Date(now);
                start.setDate(diff);
                start.setHours(0, 0, 0, 0);
                end = new Date(start);
                end.setDate(end.getDate() + 6);
                end.setHours(23, 59, 59, 999);
            } else if (period === 'monthly') {
                start = new Date(now.getFullYear(), now.getMonth(), 1);
                end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                end.setHours(23, 59, 59, 999);
            }
            return { start, end };
        }

        function getFilteredEntries(period) {
            const { start, end } = getDateRange(period);
            return shopEntries.filter(e => {
                const d = new Date(e.date);
                return d >= start && d <= end;
            });
        }

        function renderReport(period) {
            currentReportPeriod = period;
            const filtered = getFilteredEntries(period);
            const labels = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
            reportPeriodBadge.textContent = labels[period] || 'Daily';
            const count = filtered.length;
            const revenue = filtered.reduce((s, e) => s + e.productPrice, 0);
            const discount = filtered.reduce((s, e) => s + e.discountAmount, 0);
            const net = filtered.reduce((s, e) => s + e.finalTotal, 0);
            const unique = new Set(filtered.map(e => e.shopName)).size;
            reportEntries.textContent = count;
            reportRevenue.textContent = 'Rs' + revenue.toFixed(2);
            reportDiscount.textContent = 'Rs' + discount.toFixed(2);
            reportNet.textContent = 'Rs' + net.toFixed(2);
            reportUniqueShops.textContent = unique;
            if (filtered.length === 0) {
                reportTableBody.innerHTML =
                    `<tr><td colspan="8" class="empty-state"><span class="empty-icon">📊</span><p>No data for this period</p></td></tr>`;
                return;
            }
            const sorted = [...filtered].reverse();
            let html = '';
            sorted.forEach((s, i) => {
                const dateStr = new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short',
                    year: 'numeric' });
                html += `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${s.shopName}</strong></td>
                                <td><span class="category-badge">${s.category}</span></td>
                                <td>Rs${s.productPrice.toFixed(2)}</td>
                                <td>${s.discountPercentage.toFixed(1)}%</td>
                                <td>Rs${s.discountAmount.toFixed(2)}</td>
                                <td>Rs${s.finalTotal.toFixed(2)}</td>
                                <td>${dateStr}</td>
                            </tr>
                        `;
            });
            reportTableBody.innerHTML = html;
        }

        function switchReport(period) {
            document.querySelectorAll('.report-tab').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.period === period);
            });
            renderReport(period);
        }

        // ============================================================
        // SHOP REPORT EXPORT TO EXCEL
        // ============================================================
        function exportReportToExcel() {
            const filtered = getFilteredEntries(currentReportPeriod);
            if (filtered.length === 0) {
                showToast('No data to export for this period', 'warning');
                return;
            }

            const periodLabels = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
            const periodLabel = periodLabels[currentReportPeriod] || 'Report';

            const headers = ['#', 'Shop Name', 'Category', 'Product Price (Rs)', 'Discount (%)', 'Discount Amount (Rs)',
                'Final Total (Rs)', 'Date'
            ];

            const rows = filtered.map((s, i) => [
                i + 1,
                s.shopName,
                s.category,
                s.productPrice.toFixed(2),
                s.discountPercentage.toFixed(1),
                s.discountAmount.toFixed(2),
                s.finalTotal.toFixed(2),
                new Date(s.date).toLocaleDateString('en-IN')
            ]);

            const sumDisc = filtered.reduce((s, e) => s + e.discountAmount, 0);
            const sumFinal = filtered.reduce((s, e) => s + e.finalTotal, 0);
            const sumRevenue = filtered.reduce((s, e) => s + e.productPrice, 0);

            rows.push(['', '--- TOTALS ---', '', sumRevenue.toFixed(2), '', sumDisc.toFixed(2), sumFinal.toFixed(2), '']);
            rows.push(['']);
            rows.push(['Report Period:', periodLabel]);
            rows.push(['Generated on:', new Date().toLocaleString('en-IN')]);
            rows.push(['Total Entries:', filtered.length]);

            let csvContent = headers.join(',') + '\n';
            rows.forEach(row => {
                const escaped = row.map(cell => {
                    if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"'))) {
                        return `"${cell.replace(/"/g, '""')}"`;
                    }
                    return cell;
                });
                csvContent += escaped.join(',') + '\n';
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            const filename = `shop_report_${currentReportPeriod}_${new Date().toISOString().slice(0,10)}.csv`;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast(`Report (${periodLabel}) exported!`, 'success');
        }

        // ============================================================
        // SHOP EXPORT ALL
        // ============================================================
        function exportShopToExcel() {
            if (shopEntries.length === 0) { showToast('No shop data to export', 'warning'); return; }
            const headers = ['#', 'Shop Name', 'Category', 'Product Price (Rs)', 'Discount (%)', 'Discount Amount (Rs)',
                'Final Total (Rs)', 'Date'
            ];
            const rows = shopEntries.map((s, i) => [i + 1, s.shopName, s.category, s.productPrice.toFixed(2), s
                .discountPercentage.toFixed(1), s.discountAmount.toFixed(2), s.finalTotal.toFixed(2), new Date(s.date)
                .toLocaleDateString('en-IN')
            ]);
            const sumDisc = shopEntries.reduce((s, e) => s + e.discountAmount, 0);
            const sumFinal = shopEntries.reduce((s, e) => s + e.finalTotal, 0);
            rows.push(['', 'TOTAL', '', '', '', sumDisc.toFixed(2), sumFinal.toFixed(2), '']);
            let csvContent = headers.join(',') + '\n';
            rows.forEach(row => {
                const escaped = row.map(cell => (typeof cell === 'string' && cell.includes(',')) ? `"${cell}"` :
                cell);
                csvContent += escaped.join(',') + '\n';
            });
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.setAttribute('download', 'shop_data.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast('Shop data exported!', 'success');
        }

        // ============================================================
        // RIDER CRUD
        // ============================================================
        function calcFields() {
            const order = parseFloat(orderAmount.value) || 0;
            const percent = parseFloat(riderPercentage.value) || 0;
            const riderAmt = (order * percent) / 100;
            const profit = order - riderAmt;
            riderAmountField.value = 'Rs ' + riderAmt.toFixed(2);
            totalAmountField.value = 'Rs ' + profit.toFixed(2);
        }
        orderAmount.addEventListener('input', calcFields);
        riderPercentage.addEventListener('input', calcFields);

        function resetForm() {
            document.getElementById('riderForm').reset();
            riderAmountField.value = 'Rs 0.00';
            totalAmountField.value = 'Rs 0.00';
            editId.value = '';
            editingId = null;
            formSubmitBtn.innerHTML = '💾 Add Rider';
            riderFormTitle.textContent = 'Add New Rider';
        }

        function saveRider(e) {
            e.preventDefault();
            const name = riderName.value.trim();
            const order = parseFloat(orderAmount.value) || 0;
            const dist = parseFloat(distance.value) || 0;
            const percent = parseFloat(riderPercentage.value) || 0;
            const riderAmt = (order * percent) / 100;
            const profit = order - riderAmt;
            if (!name) { showToast('Please enter rider name', 'warning'); return; }
            if (order <= 0) { showToast('Order amount must be > 0', 'warning'); return; }
            if (dist < 0) { showToast('Number of orders cannot be negative', 'warning'); return; }
            if (percent < 0 || percent > 100) { showToast('Percentage must be between 0 and 100', 'warning'); return; }
            const editIdVal = editId.value;
            if (editIdVal) {
                const idx = riders.findIndex(r => r.id === parseInt(editIdVal));
                if (idx !== -1) {
                    riders[idx] = { ...riders[idx], name, orderAmount: order, distance: dist, riderPercentage: percent,
                        riderAmount: riderAmt, totalAmount: profit };
                    showToast('Rider updated!', 'success');
                }
                resetForm();
            } else {
                riders.push({ id: nextId++, name, orderAmount: order, distance: dist, riderPercentage: percent,
                    riderAmount: riderAmt, totalAmount: profit });
                showToast('Rider added!', 'success');
                resetForm();
            }
            saveToStorage();
            renderAll();
        }

        function deleteRider(id) {
            if (!confirm('Delete this rider?')) return;
            riders = riders.filter(r => r.id !== id);
            saveToStorage();
            renderAll();
            showToast('Rider deleted.', 'info');
        }

        function editRider(id) {
            const rider = riders.find(r => r.id === id);
            if (!rider) return;
            riderName.value = rider.name;
            orderAmount.value = rider.orderAmount;
            distance.value = rider.distance;
            riderPercentage.value = rider.riderPercentage;
            calcFields();
            editId.value = rider.id;
            editingId = rider.id;
            formSubmitBtn.innerHTML = '✏️ Update Rider';
            riderFormTitle.textContent = 'Edit Rider';
            document.querySelector('.rider-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
            riderName.focus();
        }

        // ============================================================
        // RIDER RENDER
        // ============================================================
        function renderRiderTable() {
            if (riders.length === 0) {
                riderTableBody.innerHTML =
                    `<tr><td colspan="8" class="empty-state"><span class="empty-icon">🚫</span><p>No riders added yet</p></td></tr>`;
                riderTableFoot.style.display = 'none';
                return;
            }
            let html = '';
            let sumRider = 0,
                sumProfit = 0;
            riders.forEach((r, i) => {
                sumRider += r.riderAmount;
                sumProfit += r.totalAmount;
                html += `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${r.name}</strong></td>
                                <td>Rs${r.orderAmount.toFixed(2)}</td>
                                <td>${r.distance.toFixed(0)}</td>
                                <td>${r.riderPercentage.toFixed(1)}%</td>
                                <td>Rs${r.riderAmount.toFixed(2)}</td>
                                <td>Rs${r.totalAmount.toFixed(2)}</td>
                                <td style="text-align:center;white-space:nowrap;">
                                    <button class="action-btn" onclick="editRider(${r.id})" title="Edit">✏️</button>
                                    <button class="action-btn danger" onclick="deleteRider(${r.id})" title="Delete">🗑️</button>
                                </td>
                            </tr>
                        `;
            });
            riderTableBody.innerHTML = html;
            riderTableFoot.style.display = 'table-footer-group';
            sumRiderAmt.textContent = 'Rs' + sumRider.toFixed(2);
            sumTotalAmt.textContent = 'Rs' + sumProfit.toFixed(2);
        }

        function updateBadges() {
            const count = riders.length;
            riderCountBadge.textContent = count + ' rider' + (count !== 1 ? 's' : '');
        }

        // ============================================================
        // RIDES CRUD
        // ============================================================
        function calcRideFields() {
            const total = parseFloat(rideTotalAmount.value) || 0;
            const percent = parseFloat(rideRiderPercent.value) || 0;
            const riderAmt = (total * percent) / 100;
            rideRiderAmt.value = 'Rs ' + riderAmt.toFixed(2);
        }

        rideTotalAmount.addEventListener('input', calcRideFields);
        rideRiderPercent.addEventListener('input', calcRideFields);

        function resetRidesForm() {
            document.getElementById('ridesForm').reset();
            rideRiderAmt.value = 'Rs 0.00';
            rideRiderPercent.value = '0';
            ridesEditId.value = '';
            ridesEditingId = null;
            ridesSubmitBtn.innerHTML = '💾 Add Ride';
            ridesFormTitle.textContent = 'Add New Ride';
            const now = new Date();
            const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
            rideDateTime.value = local.toISOString().slice(0, 16);
            rideTypeSelect.value = '';
            rideStatus.value = 'Completed';
        }

        function saveRide(e) {
            e.preventDefault();

            const rideType = rideTypeSelect.value;
            const customer = rideCustomerName.value.trim();
            const pickup = ridePickup.value.trim();
            const drop = rideDrop.value.trim();
            const dist = parseFloat(rideDistance.value) || 0;
            const total = parseFloat(rideTotalAmount.value) || 0;
            const percent = parseFloat(rideRiderPercent.value) || 0;
            const riderAmt = (total * percent) / 100;
            const status = rideStatus.value;
            const dt = rideDateTime.value;
            const driver = rideDriver.value.trim();

            if (!rideType) { showToast('Please select a ride type', 'warning'); return; }
            if (!customer) { showToast('Please enter customer name', 'warning'); return; }
            if (!pickup) { showToast('Please enter pickup area', 'warning'); return; }
            if (!drop) { showToast('Please enter drop area', 'warning'); return; }
            if (total <= 0) { showToast('Total amount must be > 0', 'warning'); return; }
            if (percent < 0 || percent > 100) { showToast('Percentage must be between 0 and 100', 'warning'); return; }
            if (!dt) { showToast('Please select date & time', 'warning'); return; }

            const editIdVal = ridesEditId.value;
            if (editIdVal) {
                const idx = rides.findIndex(r => r.id === parseInt(editIdVal));
                if (idx !== -1) {
                    rides[idx] = {
                        ...rides[idx],
                        rideType: rideType,
                        customer: customer,
                        pickup: pickup,
                        drop: drop,
                        distance: dist,
                        totalAmount: total,
                        riderPercent: percent,
                        riderAmount: riderAmt,
                        status: status,
                        dateTime: dt,
                        driver: driver
                    };
                    showToast('Ride updated!', 'success');
                }
                resetRidesForm();
            } else {
                rides.push({
                    id: ridesNextId++,
                    rideType: rideType,
                    customer: customer,
                    pickup: pickup,
                    drop: drop,
                    distance: dist,
                    totalAmount: total,
                    riderPercent: percent,
                    riderAmount: riderAmt,
                    status: status,
                    dateTime: dt,
                    driver: driver
                });
                showToast('Ride added!', 'success');
                resetRidesForm();
            }
            saveRidesToStorage();
            renderRidesAll();
            renderDashboard();
        }

        function deleteRide(id) {
            if (!confirm('Delete this ride?')) return;
            rides = rides.filter(r => r.id !== id);
            saveRidesToStorage();
            renderRidesAll();
            renderDashboard();
            showToast('Ride deleted.', 'info');
        }

        function editRide(id) {
            const ride = rides.find(r => r.id === id);
            if (!ride) return;
            rideTypeSelect.value = ride.rideType || '';
            rideCustomerName.value = ride.customer || '';
            ridePickup.value = ride.pickup || '';
            rideDrop.value = ride.drop || '';
            rideDistance.value = ride.distance || 0;
            rideTotalAmount.value = ride.totalAmount || 0;
            rideRiderPercent.value = ride.riderPercent || 0;
            rideStatus.value = ride.status || 'Completed';
            rideDateTime.value = ride.dateTime || '';
            rideDriver.value = ride.driver || '';
            calcRideFields();
            ridesEditId.value = ride.id;
            ridesEditingId = ride.id;
            ridesSubmitBtn.innerHTML = '✏️ Update Ride';
            ridesFormTitle.textContent = 'Edit Ride';
            document.querySelector('#viewRides .shop-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
            rideCustomerName.focus();
        }

        function clearAllRides() {
            if (rides.length === 0) { showToast('No rides to clear', 'info'); return; }
            if (!confirm('Delete ALL rides? This cannot be undone!')) return;
            rides = [];
            saveRidesToStorage();
            renderRidesAll();
            renderDashboard();
            showToast('All rides cleared.', 'info');
        }

        function updateRideStatus(id, newStatus) {
            const ride = rides.find(r => r.id === id);
            if (!ride) return;
            ride.status = newStatus;
            saveRidesToStorage();
            renderRidesAll();
            renderDashboard();
            showToast('Status updated to ' + newStatus, 'success');
        }

        // ============================================================
        // RIDES RENDER
        // ============================================================
        function renderRidesTable() {
            const filtered = rides.filter(r => r.status === 'Completed' || r.status === 'Cancelled');

            if (filtered.length === 0) {
                ridesTableBody.innerHTML =
                    `<tr><td colspan="12" class="empty-state"><span class="empty-icon">🚕</span><p>No completed or cancelled rides yet</p></td></tr>`;
                ridesTableFoot.style.display = 'none';
                return;
            }
            let html = '';
            let sumTotal = 0,
                sumRiderAmt = 0;
            const sorted = [...filtered].reverse();
            sorted.forEach((r, i) => {
                sumTotal += r.totalAmount || 0;
                sumRiderAmt += r.riderAmount || 0;
                const statusClass = r.status ? r.status.toLowerCase() : 'completed';
                const dateStr = new Date(r.dateTime).toLocaleString('en-IN', { day: '2-digit', month: 'short',
                    year: 'numeric', hour: '2-digit', minute: '2-digit' });
                const typeClass = r.rideType ? r.rideType.toLowerCase() : '';
                html += `
                            <tr>
                                <td>${i + 1}</td>
                                <td><span class="ride-type-badge ${typeClass}">${r.rideType || '—'}</span></td>
                                <td>${r.customer || ''}</td>
                                <td>${r.pickup || ''}</td>
                                <td>${r.drop || ''}</td>
                                <td>${(r.distance || 0).toFixed(1)}</td>
                                <td>Rs${(r.totalAmount || 0).toFixed(2)}</td>
                                <td>${(r.riderPercent || 0).toFixed(1)}%</td>
                                <td>Rs${(r.riderAmount || 0).toFixed(2)}</td>
                                <td>
                                    <select class="ride-status-select status-${statusClass}" onchange="updateRideStatus(${r.id}, this.value)">
                                        <option value="Completed" ${r.status === 'Completed' ? 'selected' : ''}>✅ Completed</option>
                                        <option value="Cancelled" ${r.status === 'Cancelled' ? 'selected' : ''}>❌ Cancelled</option>
                                    </select>
                                </td>
                                <td>${dateStr}</td>
                                <td style="text-align:center;white-space:nowrap;">
                                    <button class="action-btn" onclick="editRide(${r.id})" title="Edit">✏️</button>
                                    <button class="action-btn danger" onclick="deleteRide(${r.id})" title="Delete">🗑️</button>
                                </td>
                            </tr>
                        `;
            });
            ridesTableBody.innerHTML = html;
            ridesTableFoot.style.display = 'table-footer-group';
            ridesSumTotal.textContent = 'Rs' + sumTotal.toFixed(2);
            ridesSumRiderAmt.textContent = 'Rs' + sumRiderAmt.toFixed(2);
        }

        function renderRidesStats() {
            const count = rides.length;
            const totalOrderAmt = rides.reduce((s, r) => s + (r.totalAmount || 0), 0);
            const totalRiderAmt = rides.reduce((s, r) => s + (r.riderAmount || 0), 0);
            const profit = totalOrderAmt - totalRiderAmt;

            ridesTotal.textContent = count;
            ridesTotalFare.textContent = 'Rs' + totalOrderAmt.toFixed(2);
            ridesTotalRiderAmt.textContent = 'Rs' + totalRiderAmt.toFixed(2);
            ridesTotalProfit.textContent = 'Rs' + profit.toFixed(2);
            ridesCountBadge.textContent = count + ' ride' + (count !== 1 ? 's' : '');
        }

        function renderRidesAll() {
            renderRidesTable();
            renderRidesStats();
        }

        // ============================================================
        // RIDES EXPORT
        // ============================================================
        function exportRidesToExcel() {
            if (rides.length === 0) { showToast('No ride data to export', 'warning'); return; }
            const headers = ['#', 'Ride Type', 'Customer', 'Pickup', 'Drop', 'Distance (km)', 'Total Amount (Rs)',
                'Rider %', 'Rider Amount (Rs)', 'Status', 'Date/Time', 'Driver'
            ];
            const rows = rides.map((r, i) => [i + 1, r.rideType || '', r.customer || '', r.pickup || '', r.drop || '',
                (r.distance || 0).toFixed(1), (r.totalAmount || 0).toFixed(2), (r.riderPercent || 0).toFixed(1),
                (r.riderAmount || 0).toFixed(2), r.status || 'Completed', new Date(r.dateTime).toLocaleString(
                    'en-IN'), r.driver || ''
            ]);
            const sumTotal = rides.reduce((s, r) => s + (r.totalAmount || 0), 0);
            const sumRider = rides.reduce((s, r) => s + (r.riderAmount || 0), 0);
            rows.push(['', 'TOTAL', '', '', '', '', sumTotal.toFixed(2), '', sumRider.toFixed(2), '', '', '']);
            let csvContent = headers.join(',') + '\n';
            rows.forEach(row => {
                const escaped = row.map(cell => (typeof cell === 'string' && cell.includes(',')) ? `"${cell}"` :
                cell);
                csvContent += escaped.join(',') + '\n';
            });
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.setAttribute('download', 'rides_data.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast('Ride data exported!', 'success');
        }

        // ============================================================
        // DASHBOARD RENDER
        // ============================================================
        function renderDashboard() {
            // Total orders = sum of the "No of Orders" (distance) field
            const totalOrders = riders.reduce((s, r) => s + (r.distance || 0), 0);
            const totalOrderSum = riders.reduce((s, r) => s + r.orderAmount, 0);
            const totalCompanyProfit = riders.reduce((s, r) => s + (r.orderAmount - r.riderAmount), 0);

            dashTotalOrders.textContent = totalOrders;
            dashTotalAmount.textContent = 'Rs' + totalOrderSum.toFixed(2);
            dashCompanyProfit.textContent = 'Rs' + totalCompanyProfit.toFixed(2);
            dashShopCount.textContent = shopEntries.length;
            dashTotalRides.textContent = rides.length;
        }

        function renderAll() {
            renderRiderTable();
            renderDashboard();
            updateBadges();
        }

        // ============================================================
        // EXPORT RIDER TO EXCEL
        // ============================================================
        function exportToExcel() {
            if (riders.length === 0) { showToast('No rider data to export', 'warning'); return; }
            const headers = ['#', 'Rider Name', 'Order Amount (Rs)', 'No of Orders', 'Rider Percentage (%)',
                'Rider Amount (Rs)', 'Company Profit (Rs)'
            ];
            const rows = riders.map((r, i) => [i + 1, r.name, r.orderAmount.toFixed(2), r.distance.toFixed(0), r
                .riderPercentage.toFixed(1), r.riderAmount.toFixed(2), r.totalAmount.toFixed(2)
            ]);
            const sumRider = riders.reduce((s, r) => s + r.riderAmount, 0);
            const sumProfit = riders.reduce((s, r) => s + r.totalAmount, 0);
            rows.push(['', 'TOTAL', '', '', '', sumRider.toFixed(2), sumProfit.toFixed(2)]);
            let csvContent = headers.join(',') + '\n';
            rows.forEach(row => {
                const escaped = row.map(cell => (typeof cell === 'string' && cell.includes(',')) ? `"${cell}"` :
                cell);
                csvContent += escaped.join(',') + '\n';
            });
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.setAttribute('download', 'rider_data.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast('Rider data exported!', 'success');
        }

        // ============================================================
        // VIEW SWITCHING
        // ============================================================
        function switchView(view) {
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));

            const targetView = document.getElementById('view' + view.charAt(0).toUpperCase() + view.slice(1));
            if (targetView) targetView.classList.add('active');

            const navLink = document.querySelector(`.sidebar-nav a[data-view="${view}"]`);
            if (navLink) navLink.classList.add('active');

            const titles = {
                dashboard: 'Dashboard <small>overview</small>',
                rider: 'Order Section <small>manage riders</small>',
                shop: 'Shop Section <small>manage shops &amp; reports</small>',
                rides: 'Pickup &amp; Drop <small>manage rides</small>'
            };
            document.getElementById('pageTitle').innerHTML = titles[view] || 'Dashboard';

            closeSidebar();
            if (view === 'rider' || view === 'dashboard') renderAll();
            if (view === 'shop') renderShopAll();
            if (view === 'rides') renderRidesAll();
        }

        // ============================================================
        // SIDEBAR TOGGLE
        // ============================================================
        function toggleSidebar() {
            document.getElementById('sidebar').classList.toggle('open');
            document.getElementById('sidebarOverlay').classList.toggle('show');
        }

        function closeSidebar() {
            document.getElementById('sidebar').classList.remove('open');
            document.getElementById('sidebarOverlay').classList.remove('show');
        }
        document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

        // ============================================================
        // TOAST
        // ============================================================
        function showToast(msg, type = 'success') {
            const toast = document.getElementById('toast');
            const toastMsg = document.getElementById('toastMsg');
            const icon = toast.querySelector('.toast-icon');
            const icons = { success: '✅', warning: '⚠️', info: 'ℹ️', error: '❌' };
            icon.textContent = icons[type] || icons.success;
            const colors = { success: '#0f7b4a', warning: '#b47d2b', info: '#1a56db', error: '#c72a2a' };
            toast.style.borderLeftColor = colors[type] || colors.success;
            toastMsg.textContent = msg;
            toast.classList.add('show');
            clearTimeout(toast._timer);
            toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
        }

        // ============================================================
        // SET DATE
        // ============================================================
        function setDate() {
            const now = new Date();
            const opts = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
            document.getElementById('currentDate').textContent = now.toLocaleDateString('en-IN', opts);
        }

        // ============================================================
        // KEYBOARD SHORTCUT
        // ============================================================
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeSidebar();
        });

        // ============================================================
        // FORM EVENT BINDING (using addEventListener for reliability)
        // ============================================================
        document.addEventListener('DOMContentLoaded', function() {
            // Rider form
            const riderForm = document.getElementById('riderForm');
            riderForm.addEventListener('submit', saveRider);

            // Shop form
            const shopForm = document.getElementById('shopForm');
            shopForm.addEventListener('submit', saveShopEntry);

            // Rides form
            const ridesForm = document.getElementById('ridesForm');
            ridesForm.addEventListener('submit', saveRide);

            // Set default datetime for rides
            const now = new Date();
            const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
            rideDateTime.value = local.toISOString().slice(0, 16);

            // Load data and render
            loadFromStorage();
            loadShopFromStorage();
            loadRidesFromStorage();
            setDate();
            renderAll();
            renderShopAll();
            renderRidesAll();
        });

        // ============================================================
        // GLOBAL EXPOSURE (for inline onclick handlers)
        // ============================================================
        window.switchView = switchView;
        window.saveRider = saveRider;
        window.resetForm = resetForm;
        window.deleteRider = deleteRider;
        window.editRider = editRider;
        window.toggleSidebar = toggleSidebar;
        window.closeSidebar = closeSidebar;
        window.showToast = showToast;
        window.exportToExcel = exportToExcel;
        window.saveShopEntry = saveShopEntry;
        window.deleteShopEntry = deleteShopEntry;
        window.editShopEntry = editShopEntry;
        window.resetShopForm = resetShopForm;
        window.clearAllShop = clearAllShop;
        window.exportShopToExcel = exportShopToExcel;
        window.exportReportToExcel = exportReportToExcel;
        window.switchReport = switchReport;
        window.saveRide = saveRide;
        window.deleteRide = deleteRide;
        window.editRide = editRide;
        window.resetRidesForm = resetRidesForm;
        window.clearAllRides = clearAllRides;
        window.exportRidesToExcel = exportRidesToExcel;
        window.updateRideStatus = updateRideStatus;
        window.logoutSystem = logoutSystem;

        // Also expose render functions for inline use
        window.renderAll = renderAll;
        window.renderShopAll = renderShopAll;
        window.renderRidesAll = renderRidesAll;
        window.renderDashboard = renderDashboard;

        console.log('✅ TDS Management System loaded successfully.');
        console.log('🔐 Password is: ' + CORRECT_PASSWORD);
        console.log('📌 Use "Logout" button in sidebar to lock the system again.');
    