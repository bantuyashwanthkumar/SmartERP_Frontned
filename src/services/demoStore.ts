import { DEMO_CREDENTIALS } from '../constants/roles';
import type {
  AiMessage,
  AiRecommendation,
  ApprovalLimit,
  AuditLog,
  BillOfMaterialItem,
  CreateSalesOrderPayload,
  DashboardKPIs,
  GoodsReceipt,
  InventoryItem,
  InventoryTransaction,
  Invoice,
  MaterialShortageSummary,
  Payment,
  Product,
  ProductionOrder,
  PurchaseOrder,
  PurchaseRequisition,
  QualityCheck,
  RawMaterial,
  RevenueProductionPoint,
  RoleName,
  SalesOrder,
  StockHealthPoint,
  Supplier,
  User,
  Warehouse,
  WorkOrder,
} from '../types';

const STORAGE_KEY = 'smarterp_demo_state_v1';

export interface ErpState {
  users: User[];
  products: Product[];
  rawMaterials: RawMaterial[];
  warehouses: Warehouse[];
  inventory: InventoryItem[];
  inventoryTransactions: InventoryTransaction[];
  suppliers: Supplier[];
  salesOrders: SalesOrder[];
  purchaseRequisitions: PurchaseRequisition[];
  purchaseOrders: PurchaseOrder[];
  goodsReceipts: GoodsReceipt[];
  boms: BillOfMaterialItem[];
  productionOrders: ProductionOrder[];
  workOrders: WorkOrder[];
  qualityChecks: QualityCheck[];
  invoices: Invoice[];
  payments: Payment[];
  approvalLimits: ApprovalLimit[];
  auditLogs: AuditLog[];
  aiMessages: AiMessage[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function createInitialState(): ErpState {
  const users: User[] = DEMO_CREDENTIALS.map((cred, idx) => ({
    id: idx + 1,
    name: cred.name,
    email: cred.email,
    role: cred.role,
    department:
      cred.role === 'ADMIN'
        ? 'IT & Operations'
        : cred.role === 'PRODUCTION_PLANNER'
          ? 'Production'
          : cred.role === 'PURCHASE_MANAGER' || cred.role === 'BUYER'
            ? 'Procurement'
            : cred.role === 'WAREHOUSE_USER'
              ? 'Warehouse'
              : cred.role === 'SALES_USER'
                ? 'Sales'
                : cred.role === 'QUALITY_USER'
                  ? 'Quality Assurance'
                  : 'Finance',
    is_active: true,
    created_at: '2026-10-01T09:00:00Z',
  }));

  const suppliers: Supplier[] = [
    {
      id: 1,
      code: 'SUP-001',
      name: 'ABC Materials',
      contact_person: 'Rajesh Khanna',
      email: 'orders@abcmaterials.in',
      phone: '+91 98201 44120',
      lead_time_days: 3,
      on_time_delivery_pct: 94.5,
      rating: 4.8,
      supplied_materials: ['Raw Material X', 'Alloy Frame Blank'],
    },
    {
      id: 2,
      code: 'SUP-002',
      name: 'Precision Components Ltd',
      contact_person: 'Meera Iyer',
      email: 'dispatch@precisioncomp.in',
      phone: '+91 98450 88210',
      lead_time_days: 5,
      on_time_delivery_pct: 89.2,
      rating: 4.4,
      supplied_materials: ['Component Y', 'Servo Actuator Kit'],
    },
    {
      id: 3,
      code: 'SUP-003',
      name: 'Vanguard Fasteners & Coatings',
      contact_person: 'Suresh Menon',
      email: 'sales@vanguardfc.in',
      phone: '+91 99102 33491',
      lead_time_days: 2,
      on_time_delivery_pct: 97.1,
      rating: 4.9,
      supplied_materials: ['Industrial Polymer Resin', 'Thermal Seal Pack'],
    },
  ];

  const warehouses: Warehouse[] = [
    {
      id: 1,
      code: 'WH-MAIN',
      name: 'Main Warehouse',
      location: 'Pune Plant — Bay A',
      capacity_utilization: 74,
      manager_name: 'Vikram Singh',
    },
    {
      id: 2,
      code: 'WH-FG',
      name: 'Finished Goods Hub',
      location: 'Pune Plant — Dispatch Dock',
      capacity_utilization: 61,
      manager_name: 'Vikram Singh',
    },
  ];

  const products: Product[] = [
    {
      id: 1,
      sku: 'PRD-A100',
      name: 'Product A (Industrial Valve Assembly)',
      category: 'Finished Assembly',
      uom: 'units',
      unit_price: 2400,
      safety_stock: 150,
      reorder_point: 200,
    },
    {
      id: 2,
      sku: 'PRD-B200',
      name: 'Product B (Smart Sensor Module)',
      category: 'Electronics',
      uom: 'units',
      unit_price: 1850,
      safety_stock: 100,
      reorder_point: 140,
    },
    {
      id: 3,
      sku: 'PRD-C300',
      name: 'Product C (Hydraulic Control Unit)',
      category: 'Heavy Systems',
      uom: 'units',
      unit_price: 5200,
      safety_stock: 40,
      reorder_point: 60,
    },
  ];

  const rawMaterials: RawMaterial[] = [
    {
      id: 101,
      sku: 'RM-X001',
      name: 'Raw Material X',
      category: 'Metals & Alloys',
      uom: 'units',
      unit_cost: 200,
      safety_stock: 500,
      reorder_point: 700,
      preferred_supplier_id: 1,
      preferred_supplier_name: 'ABC Materials',
      lead_time_days: 3,
    },
    {
      id: 102,
      sku: 'RM-Y002',
      name: 'Component Y',
      category: 'Sub-Assemblies',
      uom: 'units',
      unit_cost: 350,
      safety_stock: 300,
      reorder_point: 450,
      preferred_supplier_id: 2,
      preferred_supplier_name: 'Precision Components Ltd',
      lead_time_days: 5,
    },
    {
      id: 103,
      sku: 'RM-P003',
      name: 'Industrial Polymer Resin',
      category: 'Polymers',
      uom: 'kg',
      unit_cost: 180,
      safety_stock: 250,
      reorder_point: 350,
      preferred_supplier_id: 3,
      preferred_supplier_name: 'Vanguard Fasteners & Coatings',
      lead_time_days: 2,
    },
    {
      id: 104,
      sku: 'RM-S004',
      name: 'Servo Actuator Kit',
      category: 'Motion Control',
      uom: 'units',
      unit_cost: 620,
      safety_stock: 120,
      reorder_point: 180,
      preferred_supplier_id: 2,
      preferred_supplier_name: 'Precision Components Ltd',
      lead_time_days: 5,
    },
  ];

  const inventory: InventoryItem[] = [
    {
      id: 1,
      item_id: 1,
      item_sku: 'PRD-A100',
      item_name: 'Product A (Industrial Valve Assembly)',
      item_type: 'PRODUCT',
      category: 'Finished Assembly',
      warehouse_id: 2,
      warehouse_name: 'Finished Goods Hub',
      bin_location: 'FG-01-A',
      uom: 'units',
      on_hand_quantity: 100,
      reserved_quantity: 0,
      available_quantity: 100,
      safety_stock: 150,
      reorder_point: 200,
      unit_value: 2400,
      last_updated: '2026-11-16T10:30:00Z',
    },
    {
      id: 2,
      item_id: 2,
      item_sku: 'PRD-B200',
      item_name: 'Product B (Smart Sensor Module)',
      item_type: 'PRODUCT',
      category: 'Electronics',
      warehouse_id: 2,
      warehouse_name: 'Finished Goods Hub',
      bin_location: 'FG-02-C',
      uom: 'units',
      on_hand_quantity: 280,
      reserved_quantity: 60,
      available_quantity: 220,
      safety_stock: 100,
      reorder_point: 140,
      unit_value: 1850,
      last_updated: '2026-11-16T08:15:00Z',
    },
    {
      id: 3,
      item_id: 3,
      item_sku: 'PRD-C300',
      item_name: 'Product C (Hydraulic Control Unit)',
      item_type: 'PRODUCT',
      category: 'Heavy Systems',
      warehouse_id: 2,
      warehouse_name: 'Finished Goods Hub',
      bin_location: 'FG-03-B',
      uom: 'units',
      on_hand_quantity: 75,
      reserved_quantity: 15,
      available_quantity: 60,
      safety_stock: 40,
      reorder_point: 60,
      unit_value: 5200,
      last_updated: '2026-11-15T16:40:00Z',
    },
    {
      id: 4,
      item_id: 101,
      item_sku: 'RM-X001',
      item_name: 'Raw Material X',
      item_type: 'RAW_MATERIAL',
      category: 'Metals & Alloys',
      warehouse_id: 1,
      warehouse_name: 'Main Warehouse',
      bin_location: 'RM-A1-04',
      uom: 'units',
      on_hand_quantity: 400,
      reserved_quantity: 0,
      available_quantity: 400,
      safety_stock: 500,
      reorder_point: 700,
      unit_value: 200,
      last_updated: '2026-11-16T09:00:00Z',
    },
    {
      id: 5,
      item_id: 102,
      item_sku: 'RM-Y002',
      item_name: 'Component Y',
      item_type: 'RAW_MATERIAL',
      category: 'Sub-Assemblies',
      warehouse_id: 1,
      warehouse_name: 'Main Warehouse',
      bin_location: 'RM-B2-11',
      uom: 'units',
      on_hand_quantity: 680,
      reserved_quantity: 100,
      available_quantity: 580,
      safety_stock: 300,
      reorder_point: 450,
      unit_value: 350,
      last_updated: '2026-11-16T11:20:00Z',
    },
    {
      id: 6,
      item_id: 103,
      item_sku: 'RM-P003',
      item_name: 'Industrial Polymer Resin',
      item_type: 'RAW_MATERIAL',
      category: 'Polymers',
      warehouse_id: 1,
      warehouse_name: 'Main Warehouse',
      bin_location: 'RM-C1-02',
      uom: 'kg',
      on_hand_quantity: 190,
      reserved_quantity: 40,
      available_quantity: 150,
      safety_stock: 250,
      reorder_point: 350,
      unit_value: 180,
      last_updated: '2026-11-15T14:10:00Z',
    },
    {
      id: 7,
      item_id: 104,
      item_sku: 'RM-S004',
      item_name: 'Servo Actuator Kit',
      item_type: 'RAW_MATERIAL',
      category: 'Motion Control',
      warehouse_id: 1,
      warehouse_name: 'Main Warehouse',
      bin_location: 'RM-D4-08',
      uom: 'units',
      on_hand_quantity: 210,
      reserved_quantity: 20,
      available_quantity: 190,
      safety_stock: 120,
      reorder_point: 180,
      unit_value: 620,
      last_updated: '2026-11-16T12:00:00Z',
    },
  ];

  const boms: BillOfMaterialItem[] = [
    {
      id: 1,
      product_id: 1,
      product_name: 'Product A (Industrial Valve Assembly)',
      material_id: 101,
      material_sku: 'RM-X001',
      material_name: 'Raw Material X',
      quantity_per_unit: 2,
      uom: 'units',
      machine_hours_per_100: 0.4,
      labor_hours_per_100: 2,
    },
    {
      id: 2,
      product_id: 1,
      product_name: 'Product A (Industrial Valve Assembly)',
      material_id: 102,
      material_sku: 'RM-Y002',
      material_name: 'Component Y',
      quantity_per_unit: 1,
      uom: 'units',
      machine_hours_per_100: 0.4,
      labor_hours_per_100: 2,
    },
    {
      id: 3,
      product_id: 2,
      product_name: 'Product B (Smart Sensor Module)',
      material_id: 103,
      material_sku: 'RM-P003',
      material_name: 'Industrial Polymer Resin',
      quantity_per_unit: 1.5,
      uom: 'kg',
      machine_hours_per_100: 0.6,
      labor_hours_per_100: 1.5,
    },
    {
      id: 4,
      product_id: 2,
      product_name: 'Product B (Smart Sensor Module)',
      material_id: 104,
      material_sku: 'RM-S004',
      material_name: 'Servo Actuator Kit',
      quantity_per_unit: 1,
      uom: 'units',
      machine_hours_per_100: 0.6,
      labor_hours_per_100: 1.5,
    },
    {
      id: 5,
      product_id: 3,
      product_name: 'Product C (Hydraulic Control Unit)',
      material_id: 101,
      material_sku: 'RM-X001',
      material_name: 'Raw Material X',
      quantity_per_unit: 4,
      uom: 'units',
      machine_hours_per_100: 1.2,
      labor_hours_per_100: 4,
    },
    {
      id: 6,
      product_id: 3,
      product_name: 'Product C (Hydraulic Control Unit)',
      material_id: 104,
      material_sku: 'RM-S004',
      material_name: 'Servo Actuator Kit',
      quantity_per_unit: 2,
      uom: 'units',
      machine_hours_per_100: 1.2,
      labor_hours_per_100: 4,
    },
  ];

  const salesOrders: SalesOrder[] = [
    {
      id: 1,
      order_number: 'SO-501',
      customer_name: 'XYZ Retail',
      customer_email: 'procurement@xyzretail.com',
      order_date: '2026-11-15',
      due_date: '2026-11-22',
      status: 'PRODUCTION_REQUIRED',
      total_amount: 1200000,
      is_delayed: true,
      notes: 'Only 100 units of Product A available; 400 unit shortage triggered PO-102.',
      lines: [
        {
          id: 1,
          product_id: 1,
          product_sku: 'PRD-A100',
          product_name: 'Product A (Industrial Valve Assembly)',
          quantity: 500,
          unit_price: 2400,
          line_total: 1200000,
          allocated_quantity: 100,
        },
      ],
    },
    {
      id: 2,
      order_number: 'SO-502',
      customer_name: 'Apex Automation Corp',
      customer_email: 'supply@apexauto.io',
      order_date: '2026-11-14',
      due_date: '2026-11-20',
      status: 'READY_TO_SHIP',
      total_amount: 111000,
      is_delayed: false,
      notes: 'Stock allocated from Finished Goods Hub.',
      lines: [
        {
          id: 2,
          product_id: 2,
          product_sku: 'PRD-B200',
          product_name: 'Product B (Smart Sensor Module)',
          quantity: 60,
          unit_price: 1850,
          line_total: 111000,
          allocated_quantity: 60,
        },
      ],
    },
    {
      id: 3,
      order_number: 'SO-503',
      customer_name: 'Bharat Heavy Industries',
      customer_email: 'orders@bharathi.in',
      order_date: '2026-11-10',
      due_date: '2026-11-18',
      status: 'INVOICED',
      total_amount: 260000,
      is_delayed: false,
      notes: 'Delivered and invoiced.',
      lines: [
        {
          id: 3,
          product_id: 3,
          product_sku: 'PRD-C300',
          product_name: 'Product C (Hydraulic Control Unit)',
          quantity: 50,
          unit_price: 5200,
          line_total: 260000,
          allocated_quantity: 50,
        },
      ],
    },
  ];

  const productionOrders: ProductionOrder[] = [
    {
      id: 102,
      order_number: 'PO-102',
      sales_order_number: 'SO-501',
      product_id: 1,
      product_sku: 'PRD-A100',
      product_name: 'Product A (Industrial Valve Assembly)',
      quantity: 500,
      status: 'WAITING_MATERIALS',
      scheduled_start: '2026-11-16',
      scheduled_end: '2026-11-21',
      is_delayed: true,
      delay_reason: 'Shortage of 600 units of Raw Material X (400 available / 1,000 required).',
      materials_issued: false,
      quality_status: 'PENDING',
      materials: [
        {
          material_id: 101,
          material_sku: 'RM-X001',
          material_name: 'Raw Material X',
          required_quantity: 1000,
          available_quantity: 400,
          issued_quantity: 0,
          shortage_quantity: 600,
          uom: 'units',
        },
        {
          material_id: 102,
          material_sku: 'RM-Y002',
          material_name: 'Component Y',
          required_quantity: 500,
          available_quantity: 580,
          issued_quantity: 0,
          shortage_quantity: 0,
          uom: 'units',
        },
      ],
    },
    {
      id: 103,
      order_number: 'PO-103',
      sales_order_number: 'SO-502',
      product_id: 2,
      product_sku: 'PRD-B200',
      product_name: 'Product B (Smart Sensor Module)',
      quantity: 120,
      status: 'QUALITY_CHECK',
      scheduled_start: '2026-11-12',
      scheduled_end: '2026-11-17',
      is_delayed: false,
      materials_issued: true,
      quality_status: 'PENDING',
      materials: [
        {
          material_id: 103,
          material_sku: 'RM-P003',
          material_name: 'Industrial Polymer Resin',
          required_quantity: 180,
          available_quantity: 150,
          issued_quantity: 180,
          shortage_quantity: 0,
          uom: 'kg',
        },
        {
          material_id: 104,
          material_sku: 'RM-S004',
          material_name: 'Servo Actuator Kit',
          required_quantity: 120,
          available_quantity: 190,
          issued_quantity: 120,
          shortage_quantity: 0,
          uom: 'units',
        },
      ],
    },
  ];

  const purchaseRequisitions: PurchaseRequisition[] = [
    {
      id: 201,
      requisition_number: 'PR-201',
      material_id: 101,
      material_sku: 'RM-X001',
      material_name: 'Raw Material X',
      quantity: 600,
      uom: 'units',
      estimated_amount: 120000,
      required_date: '2026-11-20',
      requested_by: 'Priya Nair (Production Planner)',
      reason: 'Shortage detected for Production Order PO-102 (SO-501)',
      production_order_number: 'PO-102',
      status: 'PENDING_APPROVAL',
      created_at: '2026-11-16T09:15:00Z',
    },
    {
      id: 202,
      requisition_number: 'PR-202',
      material_id: 103,
      material_sku: 'RM-P003',
      material_name: 'Industrial Polymer Resin',
      quantity: 200,
      uom: 'kg',
      estimated_amount: 36000,
      required_date: '2026-11-21',
      requested_by: 'Priya Nair (Production Planner)',
      reason: 'Below safety stock (150 kg available vs 250 kg safety stock)',
      status: 'APPROVED',
      approved_by: 'Rohan Kulkarni',
      approved_at: '2026-11-16T11:40:00Z',
      approver_comment: 'Approved to restore safety buffer.',
      created_at: '2026-11-15T15:30:00Z',
    },
  ];

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: 301,
      po_number: 'PO-301',
      supplier_id: 2,
      supplier_name: 'Precision Components Ltd',
      material_id: 102,
      material_name: 'Component Y',
      quantity: 300,
      uom: 'units',
      unit_price: 350,
      total_amount: 105000,
      expected_delivery: '2026-11-18',
      status: 'SHIPPED',
      is_delayed: false,
      created_at: '2026-11-13T10:00:00Z',
    },
    {
      id: 302,
      po_number: 'PO-302',
      supplier_id: 2,
      supplier_name: 'Precision Components Ltd',
      material_id: 104,
      material_name: 'Servo Actuator Kit',
      quantity: 100,
      uom: 'units',
      unit_price: 620,
      total_amount: 62000,
      expected_delivery: '2026-11-15',
      status: 'CONFIRMED',
      is_delayed: true,
      created_at: '2026-11-09T14:20:00Z',
    },
  ];

  const goodsReceipts: GoodsReceipt[] = [
    {
      id: 400,
      receipt_number: 'GR-400',
      purchase_order_id: 300,
      po_number: 'PO-300',
      supplier_name: 'ABC Materials',
      material_id: 101,
      material_name: 'Raw Material X',
      received_quantity: 400,
      uom: 'units',
      warehouse_id: 1,
      warehouse_name: 'Main Warehouse',
      received_by: 'Vikram Singh',
      status: 'RECEIVED',
      received_at: '2026-11-12T16:10:00Z',
    },
  ];

  const workOrders: WorkOrder[] = [
    {
      id: 1,
      work_order_number: 'WO-701',
      production_order_number: 'PO-102',
      product_name: 'Product A (Industrial Valve Assembly)',
      work_center: 'Machine M1 — CNC Assembly Line',
      assigned_team: 'Shift A Machining',
      estimated_hours: 12,
      actual_hours: 0,
      status: 'HOLD',
    },
    {
      id: 2,
      work_order_number: 'WO-702',
      production_order_number: 'PO-103',
      product_name: 'Product B (Smart Sensor Module)',
      work_center: 'SMT Line 2 — Calibration',
      assigned_team: 'Electronics Cell',
      estimated_hours: 8,
      actual_hours: 7.5,
      status: 'COMPLETED',
    },
  ];

  const qualityChecks: QualityCheck[] = [
    {
      id: 1,
      check_number: 'QC-801',
      production_order_id: 103,
      production_order_number: 'PO-103',
      product_name: 'Product B (Smart Sensor Module)',
      inspected_quantity: 120,
      passed_quantity: 120,
      rejected_quantity: 0,
      inspector_name: 'Ananya Verma',
      status: 'PENDING',
      notes: 'Awaiting final QA sign-off before Finished Goods Hub transfer.',
      checked_at: '2026-11-16T13:00:00Z',
    },
  ];

  const invoices: Invoice[] = [
    {
      id: 1,
      invoice_number: 'INV-2026-091',
      invoice_type: 'CUSTOMER',
      party_name: 'Bharat Heavy Industries',
      reference_number: 'SO-503',
      issue_date: '2026-11-12',
      due_date: '2026-11-27',
      amount: 260000,
      paid_amount: 260000,
      status: 'PAID',
    },
    {
      id: 2,
      invoice_number: 'INV-2026-092',
      invoice_type: 'CUSTOMER',
      party_name: 'Apex Automation Corp',
      reference_number: 'SO-502',
      issue_date: '2026-11-15',
      due_date: '2026-11-30',
      amount: 111000,
      paid_amount: 50000,
      status: 'PARTIAL',
    },
    {
      id: 3,
      invoice_number: 'SUP-INV-441',
      invoice_type: 'SUPPLIER',
      party_name: 'ABC Materials',
      reference_number: 'GR-400',
      issue_date: '2026-11-12',
      due_date: '2026-11-26',
      amount: 80000,
      paid_amount: 0,
      status: 'UNPAID',
    },
  ];

  const payments: Payment[] = [
    {
      id: 1,
      payment_number: 'PAY-1001',
      invoice_number: 'INV-2026-091',
      invoice_type: 'CUSTOMER',
      party_name: 'Bharat Heavy Industries',
      amount: 260000,
      method: 'BANK_TRANSFER',
      paid_at: '2026-11-14T11:30:00Z',
    },
    {
      id: 2,
      payment_number: 'PAY-1002',
      invoice_number: 'INV-2026-092',
      invoice_type: 'CUSTOMER',
      party_name: 'Apex Automation Corp',
      amount: 50000,
      method: 'UPI',
      paid_at: '2026-11-16T09:45:00Z',
    },
  ];

  const inventoryTransactions: InventoryTransaction[] = [
    {
      id: 1,
      reference_number: 'GR-400',
      item_name: 'Raw Material X',
      item_sku: 'RM-X001',
      item_type: 'RAW_MATERIAL',
      warehouse_name: 'Main Warehouse',
      transaction_type: 'STOCK_IN',
      quantity_change: 400,
      balance_after: 400,
      performed_by: 'Vikram Singh',
      notes: 'Goods receipt from ABC Materials',
      created_at: '2026-11-12T16:10:00Z',
    },
    {
      id: 2,
      reference_number: 'SO-502',
      item_name: 'Product B (Smart Sensor Module)',
      item_sku: 'PRD-B200',
      item_type: 'PRODUCT',
      warehouse_name: 'Finished Goods Hub',
      transaction_type: 'RESERVED',
      quantity_change: -60,
      balance_after: 220,
      performed_by: 'Neha Sharma',
      notes: 'Allocated finished stock for SO-502',
      created_at: '2026-11-14T15:00:00Z',
    },
    {
      id: 3,
      reference_number: 'PO-103',
      item_name: 'Industrial Polymer Resin',
      item_sku: 'RM-P003',
      item_type: 'RAW_MATERIAL',
      warehouse_name: 'Main Warehouse',
      transaction_type: 'PRODUCTION_ISSUE',
      quantity_change: -180,
      balance_after: 150,
      performed_by: 'Vikram Singh',
      notes: 'Issued to Production Order PO-103',
      created_at: '2026-11-15T14:10:00Z',
    },
  ];

  const approvalLimits: ApprovalLimit[] = [
    {
      id: 1,
      document_type: 'PURCHASE_REQUISITION',
      role: 'PURCHASE_MANAGER',
      max_amount: 500000,
      requires_dual_approval: false,
    },
    {
      id: 2,
      document_type: 'PURCHASE_ORDER',
      role: 'BUYER',
      max_amount: 250000,
      requires_dual_approval: true,
    },
    {
      id: 3,
      document_type: 'PRODUCTION_ORDER',
      role: 'PRODUCTION_PLANNER',
      max_amount: 1000000,
      requires_dual_approval: false,
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 1,
      actor_name: 'Neha Sharma',
      actor_role: 'SALES_USER',
      action: 'CREATE_SALES_ORDER',
      entity_type: 'SalesOrder',
      entity_id: 'SO-501',
      details: 'Created SO-501 for XYZ Retail (500 units Product A); detected 400 unit finished goods shortage.',
      source: 'USER',
      created_at: '2026-11-15T10:12:00Z',
    },
    {
      id: 2,
      actor_name: 'Priya Nair',
      actor_role: 'PRODUCTION_PLANNER',
      action: 'CREATE_REQUISITION',
      entity_type: 'PurchaseRequisition',
      entity_id: 'PR-201',
      details: 'Generated PR-201 for 600 units of Raw Material X required for PO-102.',
      source: 'USER',
      created_at: '2026-11-16T09:15:00Z',
    },
    {
      id: 3,
      actor_name: 'Rohan Kulkarni',
      actor_role: 'PURCHASE_MANAGER',
      action: 'APPROVE_REQUISITION',
      entity_type: 'PurchaseRequisition',
      entity_id: 'PR-202',
      details: 'Approved PR-202 (200 kg Industrial Polymer Resin) — ₹36,000.',
      source: 'USER',
      created_at: '2026-11-16T11:40:00Z',
    },
  ];

  const aiMessages: AiMessage[] = [
    {
      id: 'msg-welcome',
      sender: 'ASSISTANT',
      content:
        'Hello! I am the SmartERP AI Assistant. I can inspect real-time inventory, BOM requirements, delayed orders, and supplier lead times, and propose actions for your approval. I never modify ERP records without explicit human sign-off.',
      highlights: [
        'PO-102 is blocked by a 600-unit shortage of Raw Material X.',
        '2 raw materials and 1 finished good are currently below safety stock.',
        '1 purchase order (PO-302) is past its expected delivery date.',
      ],
      created_at: '2026-11-16T08:00:00Z',
    },
  ];

  return {
    users,
    products,
    rawMaterials,
    warehouses,
    inventory,
    inventoryTransactions,
    suppliers,
    salesOrders,
    purchaseRequisitions,
    purchaseOrders,
    goodsReceipts,
    boms,
    productionOrders,
    workOrders,
    qualityChecks,
    invoices,
    payments,
    approvalLimits,
    auditLogs,
    aiMessages,
  };
}

class DemoErpStore {
  private state: ErpState;

  constructor() {
    this.state = this.load();
  }

  private load(): ErpState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as ErpState;
      }
    } catch {
      // Fallback to fresh seed data if storage is corrupted
    }
    const fresh = createInitialState();
    this.save(fresh);
    return fresh;
  }

  private save(next: ErpState): void {
    this.state = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }

  reset(): ErpState {
    const fresh = createInitialState();
    this.save(fresh);
    return fresh;
  }

  getState(): ErpState {
    return this.state;
  }

  private addAudit(
    actor: User,
    action: string,
    entityType: string,
    entityId: string,
    details: string,
    source: AuditLog['source'] = 'USER'
  ): void {
    const nextId = (this.state.auditLogs[0]?.id ?? 0) + 1;
    const entry: AuditLog = {
      id: nextId,
      actor_name: actor.name,
      actor_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
      source,
      created_at: nowIso(),
    };
    this.state.auditLogs = [entry, ...this.state.auditLogs];
  }

  private recordTransaction(
    invItem: InventoryItem,
    txType: InventoryTransaction['transaction_type'],
    change: number,
    reference: string,
    actor: User,
    notes: string
  ): void {
    const nextId = (this.state.inventoryTransactions[0]?.id ?? 0) + 1;
    const tx: InventoryTransaction = {
      id: nextId,
      reference_number: reference,
      item_name: invItem.item_name,
      item_sku: invItem.item_sku,
      item_type: invItem.item_type,
      warehouse_name: invItem.warehouse_name,
      transaction_type: txType,
      quantity_change: change,
      balance_after: invItem.available_quantity,
      performed_by: actor.name,
      notes,
      created_at: nowIso(),
    };
    this.state.inventoryTransactions = [tx, ...this.state.inventoryTransactions];
  }

  authenticate(email: string, password: string): User {
    const cred = DEMO_CREDENTIALS.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.password === password
    );
    if (!cred) {
      throw new Error('Invalid email or password. Try one of the demo credentials below.');
    }
    const user =
      this.state.users.find((u) => u.email.toLowerCase() === cred.email.toLowerCase()) ??
      this.state.users[0];
    if (!user.is_active) {
      throw new Error('This user account is deactivated.');
    }
    this.addAudit(user, 'LOGIN', 'User', String(user.id), `${user.name} signed in.`, 'USER');
    this.save({ ...this.state });
    return user;
  }

  getDashboardKPIs(): DashboardKPIs {
    const lowStock = this.state.inventory.filter(
      (item) => item.available_quantity <= item.safety_stock
    ).length;
    const pendingApprovals = this.state.purchaseRequisitions.filter(
      (pr) => pr.status === 'PENDING_APPROVAL'
    ).length;
    const openPOs = this.state.purchaseOrders.filter((po) => po.status !== 'RECEIVED').length;
    const delayedProd = this.state.productionOrders.filter((p) => p.is_delayed).length;
    const delayedSales = this.state.salesOrders.filter((s) => s.is_delayed).length;
    const completedProd = this.state.productionOrders.filter(
      (p) => p.status === 'COMPLETED'
    ).length;
    const avgOtd =
      this.state.suppliers.reduce((sum, s) => sum + s.on_time_delivery_pct, 0) /
      Math.max(1, this.state.suppliers.length);
    const valuation = this.state.inventory.reduce(
      (sum, item) => sum + item.on_hand_quantity * item.unit_value,
      0
    );
    const monthlyRevenue = this.state.salesOrders.reduce((sum, s) => sum + s.total_amount, 0);
    const pendingLiabilities = this.state.invoices
      .filter((inv) => inv.invoice_type === 'SUPPLIER' && inv.status !== 'PAID')
      .reduce((sum, inv) => sum + (inv.amount - inv.paid_amount), 0);

    return {
      total_sales_orders: this.state.salesOrders.length,
      open_purchase_orders: openPOs,
      pending_approvals: pendingApprovals,
      low_stock_items: lowStock,
      delayed_production_orders: delayedProd,
      delayed_customer_orders: delayedSales,
      supplier_on_time_delivery_pct: Number(avgOtd.toFixed(1)),
      inventory_turnover: 4.8,
      production_completion_rate_pct: Math.round(
        (completedProd / Math.max(1, this.state.productionOrders.length)) * 100
      ) || 50,
      inventory_valuation: valuation,
      monthly_revenue: monthlyRevenue,
      pending_liabilities: pendingLiabilities,
    };
  }

  getRevenueProductionSeries(): RevenueProductionPoint[] {
    return [
      { month: 'Jun', sales_revenue: 920000, production_cost: 510000, units_produced: 410 },
      { month: 'Jul', sales_revenue: 1150000, production_cost: 640000, units_produced: 520 },
      { month: 'Aug', sales_revenue: 1080000, production_cost: 590000, units_produced: 485 },
      { month: 'Sep', sales_revenue: 1340000, production_cost: 710000, units_produced: 610 },
      { month: 'Oct', sales_revenue: 1490000, production_cost: 790000, units_produced: 675 },
      {
        month: 'Nov',
        sales_revenue: this.state.salesOrders.reduce((s, o) => s + o.total_amount, 0),
        production_cost: 820000,
        units_produced: 620,
      },
    ];
  }

  getStockHealthSeries(): StockHealthPoint[] {
    return this.state.inventory.map((item) => ({
      name: item.item_name.replace(/\s*\(.*?\)/, ''),
      available: item.available_quantity,
      safety_stock: item.safety_stock,
      reorder_point: item.reorder_point,
    }));
  }

  getMaterialShortageSummary(): MaterialShortageSummary[] {
    const shortages: MaterialShortageSummary[] = [];
    for (const prod of this.state.productionOrders) {
      if (prod.status === 'COMPLETED') continue;
      for (const mat of prod.materials) {
        const inv = this.state.inventory.find(
          (i) => i.item_id === mat.material_id && i.item_type === 'RAW_MATERIAL'
        );
        const available = inv ? inv.available_quantity : mat.available_quantity;
        const shortage = Math.max(0, mat.required_quantity - available);
        if (shortage > 0 && !prod.materials_issued) {
          const rm = this.state.rawMaterials.find((r) => r.id === mat.material_id);
          shortages.push({
            material_id: mat.material_id,
            material_name: mat.material_name,
            production_order_number: prod.order_number,
            required: mat.required_quantity,
            available,
            shortage,
            uom: mat.uom,
            recommended_supplier: rm?.preferred_supplier_name ?? 'ABC Materials',
            lead_time_days: rm?.lead_time_days ?? 3,
          });
        }
      }
    }
    return shortages;
  }

  adjustInventory(inventoryId: number, delta: number, reason: string, actor: User): InventoryItem {
    const item = this.state.inventory.find((i) => i.id === inventoryId);
    if (!item) throw new Error('Inventory record not found.');
    const nextOnHand = Math.max(0, item.on_hand_quantity + delta);
    item.on_hand_quantity = nextOnHand;
    item.available_quantity = Math.max(0, nextOnHand - item.reserved_quantity);
    item.last_updated = nowIso();
    this.recordTransaction(
      item,
      delta >= 0 ? 'STOCK_IN' : 'ADJUSTMENT',
      delta,
      `ADJ-${Date.now().toString().slice(-4)}`,
      actor,
      reason || 'Manual stock adjustment'
    );
    this.addAudit(
      actor,
      'ADJUST_INVENTORY',
      'Inventory',
      item.item_sku,
      `Adjusted ${item.item_name} by ${delta >= 0 ? `+${delta}` : delta} (${reason}).`
    );
    this.recomputeProductionAvailability();
    this.save({ ...this.state });
    return { ...item };
  }

  private recomputeProductionAvailability(): void {
    for (const po of this.state.productionOrders) {
      if (po.materials_issued || po.status === 'COMPLETED') continue;
      let hasShortage = false;
      po.materials = po.materials.map((mat) => {
        const inv = this.state.inventory.find(
          (i) => i.item_id === mat.material_id && i.item_type === 'RAW_MATERIAL'
        );
        const avail = inv?.available_quantity ?? mat.available_quantity;
        const shortage = Math.max(0, mat.required_quantity - avail);
        if (shortage > 0) hasShortage = true;
        return {
          ...mat,
          available_quantity: avail,
          shortage_quantity: shortage,
        };
      });
      if (!hasShortage && po.status === 'WAITING_MATERIALS') {
        po.status = 'PLANNED';
        po.is_delayed = false;
        po.delay_reason = undefined;
      }
    }
  }

  createSalesOrder(payload: CreateSalesOrderPayload, actor: User): SalesOrder {
    const nextNumber = 501 + this.state.salesOrders.length;
    const orderNumber = `SO-${nextNumber}`;
    let total = 0;
    let needsProduction = false;

    const lines = payload.lines.map((line, index) => {
      const product = this.state.products.find((p) => p.id === line.product_id);
      if (!product) throw new Error('Selected product does not exist.');
      const inv = this.state.inventory.find(
        (i) => i.item_id === product.id && i.item_type === 'PRODUCT'
      );
      const avail = inv?.available_quantity ?? 0;
      const alloc = Math.min(avail, line.quantity);
      if (alloc < line.quantity) {
        needsProduction = true;
      }
      const lineTotal = product.unit_price * line.quantity;
      total += lineTotal;
      return {
        id: Date.now() + index,
        product_id: product.id,
        product_sku: product.sku,
        product_name: product.name,
        quantity: line.quantity,
        unit_price: product.unit_price,
        line_total: lineTotal,
        allocated_quantity: alloc,
      };
    });

    const newOrder: SalesOrder = {
      id: Date.now(),
      order_number: orderNumber,
      customer_name: payload.customer_name,
      customer_email: payload.customer_email,
      order_date: new Date().toISOString().slice(0, 10),
      due_date: payload.due_date,
      status: needsProduction ? 'PRODUCTION_REQUIRED' : 'ALLOCATED',
      total_amount: total,
      is_delayed: false,
      notes:
        payload.notes ||
        (needsProduction
          ? 'Finished-goods shortage detected; production order required.'
          : 'Full quantity reserved from Finished Goods Hub.'),
      lines,
    };

    if (!needsProduction) {
      for (const line of lines) {
        const inv = this.state.inventory.find(
          (i) => i.item_id === line.product_id && i.item_type === 'PRODUCT'
        );
        if (inv) {
          inv.reserved_quantity += line.quantity;
          inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
          this.recordTransaction(
            inv,
            'RESERVED',
            -line.quantity,
            orderNumber,
            actor,
            `Reserved for ${orderNumber}`
          );
        }
      }
    }

    this.state.salesOrders = [newOrder, ...this.state.salesOrders];
    this.addAudit(
      actor,
      'CREATE_SALES_ORDER',
      'SalesOrder',
      orderNumber,
      `Created ${orderNumber} for ${payload.customer_name} (${total} INR).`
    );
    this.save({ ...this.state });
    return newOrder;
  }

  allocateSalesOrder(orderId: number, actor: User): SalesOrder {
    const order = this.state.salesOrders.find((s) => s.id === orderId);
    if (!order) throw new Error('Sales order not found.');
    let allAllocated = true;
    for (const line of order.lines) {
      const inv = this.state.inventory.find(
        (i) => i.item_id === line.product_id && i.item_type === 'PRODUCT'
      );
      const needed = line.quantity - line.allocated_quantity;
      if (needed > 0 && inv && inv.available_quantity >= needed) {
        inv.reserved_quantity += needed;
        inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
        line.allocated_quantity += needed;
        this.recordTransaction(
          inv,
          'RESERVED',
          -needed,
          order.order_number,
          actor,
          `Allocated for ${order.order_number}`
        );
      }
      if (line.allocated_quantity < line.quantity) allAllocated = false;
    }
    order.status = allAllocated ? 'READY_TO_SHIP' : 'PRODUCTION_REQUIRED';
    if (allAllocated) order.is_delayed = false;
    this.addAudit(
      actor,
      'ALLOCATE_SALES_ORDER',
      'SalesOrder',
      order.order_number,
      allAllocated
        ? `Allocated stock; ${order.order_number} is Ready to Ship.`
        : `Insufficient finished stock for ${order.order_number}.`
    );
    this.save({ ...this.state });
    return { ...order };
  }

  shipAndInvoiceSalesOrder(orderId: number, actor: User): SalesOrder {
    const order = this.state.salesOrders.find((s) => s.id === orderId);
    if (!order) throw new Error('Sales order not found.');
    for (const line of order.lines) {
      const inv = this.state.inventory.find(
        (i) => i.item_id === line.product_id && i.item_type === 'PRODUCT'
      );
      if (!inv || inv.on_hand_quantity < line.quantity) {
        throw new Error(`Insufficient stock of ${line.product_name} to ship ${order.order_number}.`);
      }
      inv.on_hand_quantity -= line.quantity;
      inv.reserved_quantity = Math.max(0, inv.reserved_quantity - line.allocated_quantity);
      inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
      inv.last_updated = nowIso();
      this.recordTransaction(
        inv,
        'STOCK_OUT',
        -line.quantity,
        order.order_number,
        actor,
        `Shipped to ${order.customer_name}`
      );
    }
    order.status = 'INVOICED';
    order.is_delayed = false;

    const existingInvoice = this.state.invoices.find(
      (i) => i.reference_number === order.order_number
    );
    if (!existingInvoice) {
      const nextNum = 93 + this.state.invoices.length;
      this.state.invoices = [
        {
          id: Date.now(),
          invoice_number: `INV-2026-0${nextNum}`,
          invoice_type: 'CUSTOMER',
          party_name: order.customer_name,
          reference_number: order.order_number,
          issue_date: new Date().toISOString().slice(0, 10),
          due_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
          amount: order.total_amount,
          paid_amount: 0,
          status: 'UNPAID',
        },
        ...this.state.invoices,
      ];
    }

    this.addAudit(
      actor,
      'SHIP_AND_INVOICE',
      'SalesOrder',
      order.order_number,
      `Shipped ${order.order_number} and generated customer invoice.`
    );
    this.save({ ...this.state });
    return { ...order };
  }

  createProductionOrder(
    productId: number,
    quantity: number,
    salesOrderNumber: string | undefined,
    actor: User
  ): ProductionOrder {
    const product = this.state.products.find((p) => p.id === productId);
    if (!product) throw new Error('Product not found.');
    const bomLines = this.state.boms.filter((b) => b.product_id === productId);
    let hasShortage = false;
    const materials = bomLines.map((b) => {
      const inv = this.state.inventory.find(
        (i) => i.item_id === b.material_id && i.item_type === 'RAW_MATERIAL'
      );
      const req = Math.ceil(b.quantity_per_unit * quantity);
      const avail = inv?.available_quantity ?? 0;
      const shortage = Math.max(0, req - avail);
      if (shortage > 0) hasShortage = true;
      return {
        material_id: b.material_id,
        material_sku: b.material_sku,
        material_name: b.material_name,
        required_quantity: req,
        available_quantity: avail,
        issued_quantity: 0,
        shortage_quantity: shortage,
        uom: b.uom,
      };
    });

    const nextNum = 104 + this.state.productionOrders.length;
    const poNumber = `PO-${nextNum}`;
    const newOrder: ProductionOrder = {
      id: nextNum,
      order_number: poNumber,
      sales_order_number: salesOrderNumber || undefined,
      product_id: product.id,
      product_sku: product.sku,
      product_name: product.name,
      quantity,
      status: hasShortage ? 'WAITING_MATERIALS' : 'PLANNED',
      scheduled_start: new Date().toISOString().slice(0, 10),
      scheduled_end: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      is_delayed: hasShortage,
      delay_reason: hasShortage ? 'Raw material shortage detected via BOM check.' : undefined,
      materials_issued: false,
      quality_status: 'PENDING',
      materials,
    };

    this.state.productionOrders = [newOrder, ...this.state.productionOrders];
    this.addAudit(
      actor,
      'CREATE_PRODUCTION_ORDER',
      'ProductionOrder',
      poNumber,
      `Planned ${poNumber} for ${quantity} units of ${product.name}.`
    );
    this.save({ ...this.state });
    return newOrder;
  }

  releaseAndIssueProduction(prodId: number, actor: User): ProductionOrder {
    const prod = this.state.productionOrders.find((p) => p.id === prodId);
    if (!prod) throw new Error('Production order not found.');
    this.recomputeProductionAvailability();
    const blocking = prod.materials.filter((m) => m.shortage_quantity > 0);
    if (blocking.length > 0) {
      throw new Error(
        `Cannot release ${prod.order_number}: short on ${blocking
          .map((b) => `${b.material_name} (${b.shortage_quantity} ${b.uom})`)
          .join(', ')}.`
      );
    }

    if (!prod.materials_issued) {
      for (const mat of prod.materials) {
        const inv = this.state.inventory.find(
          (i) => i.item_id === mat.material_id && i.item_type === 'RAW_MATERIAL'
        );
        if (inv) {
          inv.on_hand_quantity = Math.max(0, inv.on_hand_quantity - mat.required_quantity);
          inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
          inv.last_updated = nowIso();
          mat.issued_quantity = mat.required_quantity;
          this.recordTransaction(
            inv,
            'PRODUCTION_ISSUE',
            -mat.required_quantity,
            prod.order_number,
            actor,
            `Issued to ${prod.order_number}`
          );
        }
      }
      prod.materials_issued = true;
    }

    prod.status = 'QUALITY_CHECK';
    prod.is_delayed = false;
    prod.delay_reason = undefined;

    const existingQc = this.state.qualityChecks.find((q) => q.production_order_id === prod.id);
    if (!existingQc) {
      this.state.qualityChecks = [
        {
          id: Date.now(),
          check_number: `QC-${801 + this.state.qualityChecks.length}`,
          production_order_id: prod.id,
          production_order_number: prod.order_number,
          product_name: prod.product_name,
          inspected_quantity: prod.quantity,
          passed_quantity: prod.quantity,
          rejected_quantity: 0,
          inspector_name: actor.name,
          status: 'PENDING',
          notes: 'Production batch ready for quality inspection.',
          checked_at: nowIso(),
        },
        ...this.state.qualityChecks,
      ];
    }

    this.addAudit(
      actor,
      'ISSUE_MATERIALS_AND_PRODUCE',
      'ProductionOrder',
      prod.order_number,
      `Released ${prod.order_number}, issued BOM materials, and queued QA check.`
    );
    this.save({ ...this.state });
    return { ...prod };
  }

  passQualityAndComplete(qcId: number, actor: User): QualityCheck {
    const qc = this.state.qualityChecks.find((q) => q.id === qcId);
    if (!qc) throw new Error('Quality check not found.');
    qc.status = 'PASSED';
    qc.inspector_name = actor.name;
    qc.checked_at = nowIso();

    const prod = this.state.productionOrders.find((p) => p.id === qc.production_order_id);
    if (prod) {
      prod.quality_status = 'PASSED';
      prod.status = 'COMPLETED';
      const inv = this.state.inventory.find(
        (i) => i.item_id === prod.product_id && i.item_type === 'PRODUCT'
      );
      if (inv) {
        inv.on_hand_quantity += qc.passed_quantity;
        inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
        inv.last_updated = nowIso();
        this.recordTransaction(
          inv,
          'PRODUCTION_OUTPUT',
          qc.passed_quantity,
          prod.order_number,
          actor,
          `Finished goods added after QA pass (${qc.check_number})`
        );
      }
    }

    this.addAudit(
      actor,
      'QUALITY_PASS_AND_COMPLETE',
      'QualityCheck',
      qc.check_number,
      `Passed QA for ${qc.production_order_number}; added ${qc.passed_quantity} finished units to inventory.`
    );
    this.save({ ...this.state });
    return { ...qc };
  }

  createRequisition(
    materialId: number,
    quantity: number,
    reason: string,
    productionOrderNumber: string | undefined,
    actor: User,
    createdByAi = false
  ): PurchaseRequisition {
    const rm = this.state.rawMaterials.find((r) => r.id === materialId);
    if (!rm) throw new Error('Raw material not found.');
    const nextNum = 201 + this.state.purchaseRequisitions.length;
    const reqNumber = `PR-${nextNum}`;
    const pr: PurchaseRequisition = {
      id: nextNum,
      requisition_number: reqNumber,
      material_id: rm.id,
      material_sku: rm.sku,
      material_name: rm.name,
      quantity,
      uom: rm.uom,
      estimated_amount: quantity * rm.unit_cost,
      required_date: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
      requested_by: createdByAi ? `AI Assistant (Approved by ${actor.name})` : actor.name,
      reason,
      production_order_number: productionOrderNumber,
      status: 'PENDING_APPROVAL',
      created_by_ai: createdByAi,
      created_at: nowIso(),
    };
    this.state.purchaseRequisitions = [pr, ...this.state.purchaseRequisitions];
    this.addAudit(
      actor,
      'CREATE_REQUISITION',
      'PurchaseRequisition',
      reqNumber,
      `Created ${reqNumber} for ${quantity} ${rm.uom} of ${rm.name}.`,
      createdByAi ? 'AI_APPROVED' : 'USER'
    );
    this.save({ ...this.state });
    return pr;
  }

  reviewRequisition(
    reqId: number,
    decision: 'APPROVED' | 'REJECTED',
    comment: string,
    actor: User
  ): PurchaseRequisition {
    if (actor.role !== 'PURCHASE_MANAGER' && actor.role !== 'ADMIN') {
      throw new Error('Only Purchase Managers or Admins can approve or reject requisitions.');
    }
    const pr = this.state.purchaseRequisitions.find((r) => r.id === reqId);
    if (!pr) throw new Error('Purchase requisition not found.');
    if (pr.status !== 'PENDING_APPROVAL') {
      throw new Error('Only pending requisitions can be reviewed.');
    }
    pr.status = decision;
    pr.approved_by = actor.name;
    pr.approved_at = nowIso();
    pr.approver_comment = comment || (decision === 'APPROVED' ? 'Approved.' : 'Rejected.');
    this.addAudit(
      actor,
      decision === 'APPROVED' ? 'APPROVE_REQUISITION' : 'REJECT_REQUISITION',
      'PurchaseRequisition',
      pr.requisition_number,
      `${decision} ${pr.requisition_number} (${pr.material_name} x ${pr.quantity}).`
    );
    this.save({ ...this.state });
    return { ...pr };
  }

  convertRequisitionToPo(reqId: number, supplierId: number, actor: User): PurchaseOrder {
    const pr = this.state.purchaseRequisitions.find((r) => r.id === reqId);
    if (!pr) throw new Error('Requisition not found.');
    if (pr.status !== 'APPROVED') throw new Error('Only approved requisitions can convert to PO.');
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    const rm = this.state.rawMaterials.find((r) => r.id === pr.material_id);
    if (!supplier || !rm) throw new Error('Supplier or material not found.');

    const nextNum = 301 + this.state.purchaseOrders.length;
    const poNumber = `PO-${nextNum}`;
    const po: PurchaseOrder = {
      id: nextNum,
      po_number: poNumber,
      requisition_id: pr.id,
      requisition_number: pr.requisition_number,
      supplier_id: supplier.id,
      supplier_name: supplier.name,
      material_id: rm.id,
      material_name: rm.name,
      quantity: pr.quantity,
      uom: pr.uom,
      unit_price: rm.unit_cost,
      total_amount: pr.quantity * rm.unit_cost,
      expected_delivery: new Date(Date.now() + supplier.lead_time_days * 86400000)
        .toISOString()
        .slice(0, 10),
      status: 'SENT_TO_SUPPLIER',
      is_delayed: false,
      created_at: nowIso(),
    };
    pr.status = 'CONVERTED_TO_PO';
    this.state.purchaseOrders = [po, ...this.state.purchaseOrders];
    this.addAudit(
      actor,
      'CONVERT_TO_PO',
      'PurchaseOrder',
      poNumber,
      `Converted ${pr.requisition_number} into ${poNumber} with ${supplier.name}.`
    );
    this.save({ ...this.state });
    return po;
  }

  receiveGoodsForPo(poId: number, warehouseId: number, actor: User): GoodsReceipt {
    const po = this.state.purchaseOrders.find((p) => p.id === poId);
    if (!po) throw new Error('Purchase order not found.');
    if (po.status === 'RECEIVED') throw new Error('Purchase order already received.');
    const wh = this.state.warehouses.find((w) => w.id === warehouseId);
    if (!wh) throw new Error('Warehouse not found.');

    po.status = 'RECEIVED';
    po.is_delayed = false;

    const inv = this.state.inventory.find(
      (i) => i.item_id === po.material_id && i.item_type === 'RAW_MATERIAL'
    );
    if (inv) {
      inv.on_hand_quantity += po.quantity;
      inv.available_quantity = Math.max(0, inv.on_hand_quantity - inv.reserved_quantity);
      inv.last_updated = nowIso();
    }

    const nextNum = 401 + this.state.goodsReceipts.length;
    const grNumber = `GR-${nextNum}`;
    const gr: GoodsReceipt = {
      id: nextNum,
      receipt_number: grNumber,
      purchase_order_id: po.id,
      po_number: po.po_number,
      supplier_name: po.supplier_name,
      material_id: po.material_id,
      material_name: po.material_name,
      received_quantity: po.quantity,
      uom: po.uom,
      warehouse_id: wh.id,
      warehouse_name: wh.name,
      received_by: actor.name,
      status: 'RECEIVED',
      received_at: nowIso(),
    };
    this.state.goodsReceipts = [gr, ...this.state.goodsReceipts];

    if (inv) {
      this.recordTransaction(
        inv,
        'STOCK_IN',
        po.quantity,
        grNumber,
        actor,
        `Received ${po.po_number} from ${po.supplier_name}`
      );
    }

    this.state.invoices = [
      {
        id: Date.now(),
        invoice_number: `SUP-INV-${442 + this.state.invoices.length}`,
        invoice_type: 'SUPPLIER',
        party_name: po.supplier_name,
        reference_number: grNumber,
        issue_date: new Date().toISOString().slice(0, 10),
        due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        amount: po.total_amount,
        paid_amount: 0,
        status: 'UNPAID',
      },
      ...this.state.invoices,
    ];

    this.recomputeProductionAvailability();
    this.addAudit(
      actor,
      'RECEIVE_GOODS',
      'GoodsReceipt',
      grNumber,
      `Recorded ${grNumber} for ${po.po_number} (+${po.quantity} ${po.uom} ${po.material_name}).`
    );
    this.save({ ...this.state });
    return gr;
  }

  recordInvoicePayment(
    invoiceId: number,
    amount: number,
    method: Payment['method'],
    actor: User
  ): Invoice {
    const inv = this.state.invoices.find((i) => i.id === invoiceId);
    if (!inv) throw new Error('Invoice not found.');
    const remaining = inv.amount - inv.paid_amount;
    const payAmt = Math.min(remaining, Math.max(0, amount));
    if (payAmt <= 0) throw new Error('Invalid payment amount.');
    inv.paid_amount += payAmt;
    inv.status = inv.paid_amount >= inv.amount ? 'PAID' : 'PARTIAL';

    this.state.payments = [
      {
        id: Date.now(),
        payment_number: `PAY-${1001 + this.state.payments.length}`,
        invoice_number: inv.invoice_number,
        invoice_type: inv.invoice_type,
        party_name: inv.party_name,
        amount: payAmt,
        method,
        paid_at: nowIso(),
      },
      ...this.state.payments,
    ];

    this.addAudit(
      actor,
      'RECORD_PAYMENT',
      'Invoice',
      inv.invoice_number,
      `Recorded ₹${payAmt} (${method}) for ${inv.invoice_number}.`
    );
    this.save({ ...this.state });
    return { ...inv };
  }

  updateUserRole(userId: number, role: RoleName, isActive: boolean, actor: User): User {
    const target = this.state.users.find((u) => u.id === userId);
    if (!target) throw new Error('User not found.');
    target.role = role;
    target.is_active = isActive;
    this.addAudit(
      actor,
      'UPDATE_USER',
      'User',
      target.email,
      `Updated role to ${role} (active=${isActive}).`
    );
    this.save({ ...this.state });
    return { ...target };
  }

  askAiAssistant(question: string): AiMessage[] {
    const userMsg: AiMessage = {
      id: `user-${Date.now()}`,
      sender: 'USER',
      content: question,
      created_at: nowIso(),
    };

    const q = question.toLowerCase();
    let answer = '';
    let highlights: string[] = [];
    let recommendation: AiRecommendation | undefined;

    const shortages = this.getMaterialShortageSummary();
    const delayedPOs = this.state.purchaseOrders.filter((p) => p.is_delayed);
    const pendingPRs = this.state.purchaseRequisitions.filter(
      (r) => r.status === 'PENDING_APPROVAL'
    );
    const lowStock = this.state.inventory.filter(
      (i) => i.available_quantity <= i.safety_stock
    );

    if (q.includes('po-102') || q.includes('short') || q.includes('requisition') || q.includes('raw material x')) {
      const rmXShortage = shortages.find((s) => s.material_id === 101);
      if (rmXShortage) {
        answer = `Production Order ${rmXShortage.production_order_number} requires ${rmXShortage.required} ${rmXShortage.uom} of ${rmXShortage.material_name}. Current available stock is ${rmXShortage.available} ${rmXShortage.uom}, resulting in a ${rmXShortage.shortage}-unit shortage. ${rmXShortage.recommended_supplier} has the lowest lead time (${rmXShortage.lead_time_days} days).`;
        highlights = [
          `Required: ${rmXShortage.required} ${rmXShortage.uom} | Available: ${rmXShortage.available} ${rmXShortage.uom}`,
          `Shortage: ${rmXShortage.shortage} ${rmXShortage.uom}`,
          `Recommended Supplier: ${rmXShortage.recommended_supplier} (${rmXShortage.lead_time_days} days lead time)`,
        ];
        recommendation = {
          id: `rec-${Date.now()}`,
          title: `Create Purchase Requisition for ${rmXShortage.shortage} units of ${rmXShortage.material_name}`,
          summary: `Estimated cost ₹${(rmXShortage.shortage * 200).toLocaleString('en-IN')} via ${rmXShortage.recommended_supplier} for ${rmXShortage.production_order_number}.`,
          action_type: 'CREATE_PURCHASE_REQUISITION',
          payload: {
            material_id: rmXShortage.material_id,
            material_name: rmXShortage.material_name,
            quantity: rmXShortage.shortage,
            production_order_number: rmXShortage.production_order_number,
            supplier_name: rmXShortage.recommended_supplier,
            estimated_amount: rmXShortage.shortage * 200,
          },
          impact_note: 'Creates a Pending Approval Purchase Requisition and logs an audit entry.',
          status: 'PENDING',
          created_at: nowIso(),
        };
      } else {
        answer = 'All BOM materials for PO-102 are currently available in Main Warehouse! You can release PO-102 to start production.';
        const po102 = this.state.productionOrders.find((p) => p.order_number === 'PO-102');
        if (po102 && po102.status !== 'COMPLETED' && !po102.materials_issued) {
          recommendation = {
            id: `rec-${Date.now()}`,
            title: 'Release Production Order PO-102 & Issue Materials',
            summary: 'All required materials are now in stock; release PO-102 to production.',
            action_type: 'RELEASE_PRODUCTION_ORDER',
            payload: {
              production_order_number: 'PO-102',
            },
            impact_note: 'Issues BOM materials from inventory and starts QA workflow.',
            status: 'PENDING',
            created_at: nowIso(),
          };
        }
      }
    } else if (q.includes('delay') || q.includes('purchase order')) {
      answer =
        delayedPOs.length > 0
          ? `There ${delayedPOs.length === 1 ? 'is' : 'are'} ${delayedPOs.length} delayed purchase order(s): ${delayedPOs
              .map((p) => `${p.po_number} (${p.material_name} from ${p.supplier_name}, expected ${p.expected_delivery})`)
              .join('; ')}.`
          : 'There are currently no delayed purchase orders.';
      highlights = delayedPOs.map(
        (p) => `${p.po_number}: ${p.material_name} (${p.quantity} ${p.uom}) — Expected ${p.expected_delivery}`
      );
    } else if (q.includes('approval') || q.includes('pending')) {
      answer =
        pendingPRs.length > 0
          ? `There ${pendingPRs.length === 1 ? 'is' : 'are'} ${pendingPRs.length} purchase requisition(s) awaiting Purchase Manager review.`
          : 'No purchase requisitions are currently pending approval.';
      highlights = pendingPRs.map(
        (r) => `${r.requisition_number}: ${r.quantity} ${r.uom} ${r.material_name} (₹${r.estimated_amount.toLocaleString('en-IN')})`
      );
    } else if (q.includes('run out') || q.includes('low') || q.includes('stock') || q.includes('week')) {
      answer = `${lowStock.length} item(s) are at or below safety stock right now and face stockout risk this week.`;
      highlights = lowStock.map(
        (i) => `${i.item_name}: ${i.available_quantity} ${i.uom} available (safety stock: ${i.safety_stock})`
      );
    } else if (q.includes('supplier') || q.includes('lead time')) {
      const sorted = [...this.state.suppliers].sort((a, b) => a.lead_time_days - b.lead_time_days);
      answer = `Fastest supplier by lead time is ${sorted[0].name} (${sorted[0].lead_time_days} days, ${sorted[0].on_time_delivery_pct}% on-time delivery).`;
      highlights = sorted.map(
        (s) => `${s.name}: ${s.lead_time_days}d lead time · ${s.on_time_delivery_pct}% OTD · Supplies ${s.supplied_materials.join(', ')}`
      );
    } else {
      answer = `SmartERP summary: ${this.state.salesOrders.length} sales orders, ${pendingPRs.length} pending approvals, ${lowStock.length} low-stock items, and ${shortages.length} active production material shortage(s). Ask about "PO-102", "low stock", "delayed purchase orders", or "pending approvals".`;
      highlights = [
        `Low-stock items: ${lowStock.map((l) => l.item_name).join(', ') || 'None'}`,
        `Pending approvals: ${pendingPRs.map((p) => p.requisition_number).join(', ') || 'None'}`,
      ];
    }

    const aiMsg: AiMessage = {
      id: `ai-${Date.now() + 1}`,
      sender: 'ASSISTANT',
      content: answer,
      highlights,
      recommendation,
      created_at: nowIso(),
    };

    this.state.aiMessages = [...this.state.aiMessages, userMsg, aiMsg];
    this.save({ ...this.state });
    return [...this.state.aiMessages];
  }

  reviewAiRecommendation(
    messageId: string,
    decision: 'APPROVED' | 'REJECTED',
    actor: User
  ): AiMessage[] {
    const msg = this.state.aiMessages.find((m) => m.id === messageId);
    if (!msg || !msg.recommendation) throw new Error('Recommendation not found.');
    if (msg.recommendation.status !== 'PENDING') {
      throw new Error('This recommendation has already been reviewed.');
    }

    const rec = msg.recommendation;
    rec.status = decision;
    rec.reviewed_by = actor.name;
    rec.reviewed_at = nowIso();

    if (decision === 'APPROVED') {
      if (rec.action_type === 'CREATE_PURCHASE_REQUISITION' && rec.payload.material_id && rec.payload.quantity) {
        this.createRequisition(
          rec.payload.material_id,
          rec.payload.quantity,
          `AI recommendation approved by ${actor.name} for ${rec.payload.production_order_number ?? 'stock replenishment'}`,
          rec.payload.production_order_number,
          actor,
          true
        );
      } else if (rec.action_type === 'RELEASE_PRODUCTION_ORDER' && rec.payload.production_order_number) {
        const prod = this.state.productionOrders.find(
          (p) => p.order_number === rec.payload.production_order_number
        );
        if (prod) {
          this.releaseAndIssueProduction(prod.id, actor);
        }
      }
      this.addAudit(
        actor,
        'AI_RECOMMENDATION_APPROVED',
        'AiRecommendation',
        rec.id,
        `Approved AI recommendation: ${rec.title}`,
        'AI_APPROVED'
      );
    } else {
      this.addAudit(
        actor,
        'AI_RECOMMENDATION_REJECTED',
        'AiRecommendation',
        rec.id,
        `Rejected AI recommendation: ${rec.title}`,
        'USER'
      );
    }

    this.save({ ...this.state });
    return [...this.state.aiMessages];
  }
}

export const demoStore = new DemoErpStore();
