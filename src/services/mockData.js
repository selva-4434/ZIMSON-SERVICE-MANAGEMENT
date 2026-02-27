// ── Mock Data — Zimson WMS ────────────────────────────────────

export const REGIONS = ['Coimbatore', 'Chennai', 'Bangalore', 'Cochin', 'Kerala', 'Hyderabad'];
export const BRANDS = ['Rolex', 'Omega', 'Seiko', 'Tissot', 'Tag Heuer', 'Casio', 'Citizen', 'Titan', 'Longines', 'Rado'];
export const SERVICE_TYPES = ['Battery Replacement', 'Full Service', 'Strap Replacement', 'Crystal Replacement', 'Crown/Button Repair', 'Water Resistance Test', 'Polishing', 'Complete Overhaul'];
export const SPARE_CATEGORIES = ['Movement Parts', 'Crystal/Glass', 'Case & Crown', 'Bracelet & Strap', 'Dial', 'Battery', 'Gaskets & Seals', 'Tools & Consumables'];
export const CUSTOMER_CATEGORIES = ['Regular', 'Premium', 'B2B Corporate', 'Warranty', 'VIP'];

// ── Customers ────────────────────────────────────────────────
export const mockCustomers = [
    { id: 'C001', customerId: 'ZC-2024-001', name: 'Arjun Mehta', phone: '9876543210', email: 'arjun@gmail.com', type: 'B2C', category: 'Premium', city: 'Coimbatore', region: 'Coimbatore', gstin: null, addresses: [{ type: 'Billing', line1: '12, Anna Nagar', city: 'Coimbatore', pin: '641001' }] },
    { id: 'C002', customerId: 'ZC-2024-002', name: 'TechCorp Pvt Ltd', phone: '9876543211', email: 'admin@techcorp.com', type: 'B2B', category: 'B2B Corporate', city: 'Bangalore', region: 'Bangalore', gstin: '29AABCT1234M1Z1', addresses: [{ type: 'Billing', line1: '45 MG Road', city: 'Bangalore', pin: '560001' }, { type: 'Shipping', line1: '78 Whitefield', city: 'Bangalore', pin: '560066' }] },
    { id: 'C003', customerId: 'ZC-2024-003', name: 'Rajesh Kumar', phone: '9876543213', email: 'rajesh@yahoo.com', type: 'B2C', category: 'Regular', city: 'Kochi', region: 'Cochin', gstin: null, addresses: [{ type: 'Billing', line1: '23, MG Road', city: 'Kochi', pin: '682001' }] },
    { id: 'C004', customerId: 'ZC-2024-004', name: 'Meena Iyer', phone: '9876543214', email: 'meena@hotmail.com', type: 'B2C', category: 'VIP', city: 'Chennai', region: 'Chennai', gstin: null, addresses: [{ type: 'Billing', line1: '55, T Nagar', city: 'Chennai', pin: '600017' }] },
    { id: 'C005', customerId: 'ZC-2024-005', name: 'Global Watches Ltd', phone: '9876543215', email: 'info@globalwatches.com', type: 'B2B', category: 'B2B Corporate', city: 'Hyderabad', region: 'Hyderabad', gstin: '36AABCG5678M1Z3', addresses: [{ type: 'Billing', line1: '100, Hitech City', city: 'Hyderabad', pin: '500081' }] },
];

// ── Technicians ──────────────────────────────────────────────
export const mockTechnicians = [
    { id: 'T001', name: 'Ravi Kumar', grade: 'Grade A', region: 'Coimbatore', available: true, activeJobs: 2, skills: ['Full Service', 'Complete Overhaul'], phone: '9800001111' },
    { id: 'T002', name: 'Suresh M', grade: 'Grade A', region: 'Chennai', available: false, activeJobs: 5, skills: ['Full Service', 'Water Resistance Test'], phone: '9800002222' },
    { id: 'T003', name: 'Krishnan P', grade: 'Grade B', region: 'Coimbatore', available: true, activeJobs: 1, skills: ['Battery Replacement', 'Crystal Replacement'], phone: '9800003333' },
    { id: 'T004', name: 'Anand R', grade: 'Grade B', region: 'Bangalore', available: true, activeJobs: 3, skills: ['Strap Replacement', 'Polishing'], phone: '9800004444' },
    { id: 'T005', name: 'Vijay S', grade: 'Grade C', region: 'Cochin', available: true, activeJobs: 0, skills: ['Battery Replacement'], phone: '9800005555' },
];

// ── Vendors ──────────────────────────────────────────────────
export const mockVendors = [
    { id: 'V001', name: 'Swiss Parts India', code: 'SPI', contact: 'Ramesh', phone: '9700001111', email: 'ramesh@swissparts.in', gstin: '33AABCS1234M1Z1', city: 'Mumbai', paymentTerms: 'Net 30', category: 'Movement Parts', balance: 45000 },
    { id: 'V002', name: 'Crystal Clear Co', code: 'CCC', contact: 'Anita', phone: '9700002222', email: 'anita@crystalclear.com', gstin: '27AABCC5678M1Z2', city: 'Pune', paymentTerms: 'Net 15', category: 'Crystal/Glass', balance: 12500 },
    { id: 'V003', name: 'Strap World', code: 'STW', contact: 'Mohan', phone: '9700003333', email: 'mohan@strapworld.com', gstin: '29AABCS9012M1Z3', city: 'Bangalore', paymentTerms: 'COD', category: 'Bracelet & Strap', balance: 8200 },
    { id: 'V004', name: 'Battery Hub', code: 'BTH', contact: 'Priya', phone: '9700004444', email: 'priya@batteryhub.com', gstin: '33AABCB3456M1Z4', city: 'Chennai', paymentTerms: 'Net 7', category: 'Battery', balance: 3400 },
];

// ── Spare Parts ──────────────────────────────────────────────
export const mockSpares = [
    { id: 'SP001', name: 'ETA 2824 Movement', sku: 'MVT-ETA2824', brand: 'ETA', category: 'Movement Parts', rate: 8500, stock: 4, minStock: 2, unit: 'Pcs', vendor: 'V001', hsn: '9114', gstRate: 12 },
    { id: 'SP002', name: 'Mineral Crystal 30mm', sku: 'CRY-MIN30', brand: 'Generic', category: 'Crystal/Glass', rate: 450, stock: 18, minStock: 5, unit: 'Pcs', vendor: 'V002', hsn: '7015', gstRate: 18 },
    { id: 'SP003', name: 'Leather Strap 20mm Brown', sku: 'STR-LTH20B', brand: 'Generic', category: 'Bracelet & Strap', rate: 320, stock: 25, minStock: 10, unit: 'Pcs', vendor: 'V003', hsn: '4205', gstRate: 12 },
    { id: 'SP004', name: 'SR626SW Battery', sku: 'BAT-SR626', brand: 'Sony', category: 'Battery', rate: 80, stock: 120, minStock: 30, unit: 'Pcs', vendor: 'V004', hsn: '8506', gstRate: 5 },
    { id: 'SP005', name: 'Seiko NH35 Movement', sku: 'MVT-NH35', brand: 'Seiko', category: 'Movement Parts', rate: 4200, stock: 6, minStock: 3, unit: 'Pcs', vendor: 'V001', hsn: '9114', gstRate: 12 },
    { id: 'SP006', name: 'Crown & Tube Set', sku: 'CRN-SET01', brand: 'Generic', category: 'Case & Crown', rate: 280, stock: 40, minStock: 10, unit: 'Set', vendor: 'V001', hsn: '9113', gstRate: 18 },
    { id: 'SP007', name: 'Rubber Gasket O-Ring', sku: 'GSK-O01', brand: 'Generic', category: 'Gaskets & Seals', rate: 45, stock: 200, minStock: 50, unit: 'Pcs', vendor: 'V002', hsn: '4016', gstRate: 18 },
];

// ── Spare Inward ─────────────────────────────────────────────
export const mockSpareInward = [
    { id: 'IN001', inwardNo: 'SIN/2024/001', vendor: 'V001', date: '2024-01-10', status: 'Received', items: [{ spareId: 'SP001', name: 'ETA 2824 Movement', qty: 5, rate: 8000, gstRate: 12, total: 44800 }, { spareId: 'SP005', name: 'Seiko NH35 Movement', qty: 3, rate: 3900, gstRate: 12, total: 13104 }], totalAmount: 57904 },
    { id: 'IN002', inwardNo: 'SIN/2024/002', vendor: 'V002', date: '2024-01-15', status: 'Pending', items: [{ spareId: 'SP002', name: 'Mineral Crystal 30mm', qty: 20, rate: 400, gstRate: 18, total: 9440 }], totalAmount: 9440 },
    { id: 'IN003', inwardNo: 'SIN/2024/003', vendor: 'V004', date: '2024-01-20', status: 'Received', items: [{ spareId: 'SP004', name: 'SR626SW Battery', qty: 100, rate: 70, gstRate: 5, total: 7350 }], totalAmount: 7350 },
];

// ── Spare Transfers ──────────────────────────────────────────
export const mockSpareTransfers = [
    { id: 'ST001', transferNo: 'STR/2024/001', from: 'Coimbatore', to: 'Chennai', date: '2024-01-12', status: 'Pending', items: [{ spareId: 'SP002', name: 'Mineral Crystal 30mm', qty: 5 }, { spareId: 'SP004', name: 'SR626SW Battery', qty: 20 }] },
    { id: 'ST002', transferNo: 'STR/2024/002', from: 'Bangalore', to: 'Cochin', date: '2024-01-18', status: 'Received', items: [{ spareId: 'SP003', name: 'Leather Strap 20mm Brown', qty: 8 }] },
];

// ── Service Requests ─────────────────────────────────────────
export const mockSRs = [
    { id: 'SR001', srNumber: 'ZMS/CBE/2024/001', customer: mockCustomers[0], brand: 'Rolex', model: 'Submariner', serial: 'ROL-2023-001', issue: 'Watch not keeping time accurately, needs full service', serviceType: 'Full Service', status: 'In Progress', region: 'Coimbatore', estimateAmount: 12500, paymentStatus: 'Pending', createdAt: '2024-01-10', assignedTech: 'T001', techStatus: 'Repair in Progress', timeline: [{ status: 'Received', date: '2024-01-10', by: 'Store', note: 'Watch received from customer' }, { status: 'Under Analysis', date: '2024-01-11', by: 'Tech: Ravi Kumar', note: 'Diagnosed—requires full overhaul' }, { status: 'Repair in Progress', date: '2024-01-12', by: 'Tech: Ravi Kumar', note: 'Parts ordered' }], spareParts: [{ name: 'ETA 2824 Movement', qty: 1, rate: 8500 }] },
    { id: 'SR002', srNumber: 'ZMS/BLR/2024/002', customer: mockCustomers[1], brand: 'Omega', model: 'Seamaster', serial: 'OMG-2022-045', issue: 'Battery dead, requires replacement', serviceType: 'Battery Replacement', status: 'Pending Approval', region: 'Bangalore', estimateAmount: 2800, paymentStatus: 'Pending', createdAt: '2024-01-12', assignedTech: null, techStatus: null, timeline: [{ status: 'Received', date: '2024-01-12', by: 'Store', note: 'Watch received' }, { status: 'Estimate Sent', date: '2024-01-13', by: 'Store', note: 'Estimate ₹2800 sent via OTP' }], spareParts: [] },
    { id: 'SR003', srNumber: 'ZMS/KER/2024/003', customer: mockCustomers[2], brand: 'Seiko', model: 'Presage', serial: 'SEI-2021-089', issue: 'Crown broken, unable to set time', serviceType: 'Crown/Button Repair', status: 'New', region: 'Kerala', estimateAmount: 1800, paymentStatus: 'Pending', createdAt: '2024-01-14', assignedTech: null, techStatus: null, timeline: [{ status: 'Received', date: '2024-01-14', by: 'Store', note: 'Walk-in customer' }], spareParts: [] },
    { id: 'SR004', srNumber: 'ZMS/CBE/2024/004', customer: mockCustomers[3], brand: 'Tissot', model: 'PR 516', serial: 'TIS-2020-112', issue: 'Crystal cracked and scratched', serviceType: 'Crystal Replacement', status: 'Completed', region: 'Coimbatore', estimateAmount: 3200, paymentStatus: 'Paid', createdAt: '2024-01-05', assignedTech: 'T003', techStatus: 'Completed', timeline: [{ status: 'Received', date: '2024-01-05', by: 'Store' }, { status: 'Completed', date: '2024-01-08', by: 'Tech: Krishnan P' }], spareParts: [{ name: 'Mineral Crystal 30mm', qty: 1, rate: 450 }] },
    { id: 'SR005', srNumber: 'ZMS/HYD/2024/005', customer: mockCustomers[4], brand: 'Tag Heuer', model: 'Carrera', serial: 'TAG-2019-007', issue: 'Water entered the case during swimming', serviceType: 'Water Resistance Test', status: 'Closed', region: 'Hyderabad', estimateAmount: 5500, paymentStatus: 'Paid', createdAt: '2023-12-28', assignedTech: 'T001', techStatus: 'Completed', timeline: [{ status: 'Received', date: '2023-12-28', by: 'Store' }, { status: 'Completed', date: '2024-01-03', by: 'Tech: Ravi Kumar' }, { status: 'Closed', date: '2024-01-04', by: 'Store' }], spareParts: [{ name: 'Rubber Gasket O-Ring', qty: 2, rate: 45 }] },
];

// ── Purchase Orders ──────────────────────────────────────────
export const mockPurchaseOrders = [
    { id: 'PO001', poNumber: 'PO/2024/001', vendor: 'V001', date: '2024-01-08', status: 'Approved', approvalLevel: 3, items: [{ spareId: 'SP001', name: 'ETA 2824 Movement', qty: 5, rate: 8000, total: 40000 }], totalAmount: 40000, grnCreated: true },
    { id: 'PO002', poNumber: 'PO/2024/002', vendor: 'V002', date: '2024-01-15', status: 'Pending Approval', approvalLevel: 1, items: [{ spareId: 'SP002', name: 'Mineral Crystal 30mm', qty: 20, rate: 400, total: 8000 }], totalAmount: 8000, grnCreated: false },
    { id: 'PO003', poNumber: 'PO/2024/003', vendor: 'V004', date: '2024-01-22', status: 'Draft', approvalLevel: 0, items: [{ spareId: 'SP004', name: 'SR626SW Battery', qty: 100, rate: 70, total: 7000 }], totalAmount: 7000, grnCreated: false },
];

// ── Accounts ─────────────────────────────────────────────────
export const mockDaybook = [
    { id: 'DB001', date: '2024-01-25', type: 'Income', category: 'Service', description: 'SR ZMS/CBE/2024/004 — Crystal Replacement', amount: 3200, mode: 'Cash', ref: 'SR004' },
    { id: 'DB002', date: '2024-01-25', type: 'Income', category: 'Service', description: 'SR ZMS/HYD/2024/005 — Water Resistance Test', amount: 5500, mode: 'Bank Transfer', ref: 'SR005' },
    { id: 'DB003', date: '2024-01-24', type: 'Expense', category: 'Purchase', description: 'Vendor SPI — PO/2024/001', amount: 40000, mode: 'Bank Transfer', ref: 'PO001' },
    { id: 'DB004', date: '2024-01-24', type: 'Expense', category: 'Operational', description: 'Electricity Bill — CBE Office', amount: 3500, mode: 'Cash', ref: 'EXP001' },
    { id: 'DB005', date: '2024-01-23', type: 'Income', category: 'Quick Bill', description: 'QB Walk-in — Battery + Strap', amount: 650, mode: 'Cash', ref: 'QB001' },
];

// ── SR Transfers ─────────────────────────────────────────────
export const mockSRTransfers = [
    { id: 'SRT001', transferNo: 'SRT/2024/001', srNumber: 'ZMS/CBE/2024/003', srId: 'SR003', from: 'Coimbatore', to: 'Chennai', date: '2024-01-16', status: 'Pending', reason: 'No Grade A technician available locally', initiatedBy: 'Store User' },
    { id: 'SRT002', transferNo: 'SRT/2024/002', srNumber: 'ZMS/BLR/2024/002', srId: 'SR002', from: 'Bangalore', to: 'Coimbatore', date: '2024-01-14', status: 'Received', reason: 'Customer requested preferred SC', initiatedBy: 'HO Manager' },
];

// ── Warranty Records ─────────────────────────────────────────
export const mockWarranty = [
    { id: 'W001', srId: 'SR001', srNumber: 'ZMS/CBE/2024/001', brand: 'Rolex', model: 'Submariner', serial: 'ROL-2023-001', companyWarranty: true, companyWarrantyExpiry: '2025-03-15', serviceWarranty: true, serviceWarrantyExpiry: '2024-07-10', customer: 'Arjun Mehta', status: 'Active' },
    { id: 'W002', srId: 'SR004', srNumber: 'ZMS/CBE/2024/004', brand: 'Tissot', model: 'PR 516', serial: 'TIS-2020-112', companyWarranty: false, companyWarrantyExpiry: null, serviceWarranty: true, serviceWarrantyExpiry: '2024-04-08', customer: 'Meena Iyer', status: 'Active' },
];

// ── Dashboard Stats ───────────────────────────────────────────
export function getDashboardStats(region = 'all') {
    const srs = region === 'all' ? mockSRs : mockSRs.filter(s => s.region === region);
    return {
        total: srs.length,
        pending: srs.filter(s => s.status === 'Pending Approval' || s.status === 'New').length,
        inProgress: srs.filter(s => s.status === 'In Progress').length,
        completed: srs.filter(s => s.status === 'Completed' || s.status === 'Closed').length,
        revenue: srs.filter(s => s.paymentStatus === 'Paid').reduce((sum, s) => sum + s.estimateAmount, 0),
        pendingPayment: srs.filter(s => s.paymentStatus === 'Pending').reduce((sum, s) => sum + s.estimateAmount, 0),
        techUtilisation: Math.round((mockTechnicians.filter(t => !t.available).length / mockTechnicians.length) * 100),
        lowStockSpares: mockSpares.filter(s => s.stock <= s.minStock).length,
    };
}
