export type Role = "owner" | "manager" | "attendant" | "storekeeper" | "sales"
export type PoultryType = "layer" | "broiler" | "noiler"
export type BatchStatus = "growing" | "laying" | "sold" | "completed" | "archived"
export type PaymentMethod = "cash" | "bank_transfer" | "pos"
export type PaymentStatus = "confirmed" | "pending"
export type SaleStatus = "completed" | "voided"
export type OrderStatus =
  | "new"
  | "contacted"
  | "awaiting_customer"
  | "confirmed"
  | "fulfilled"
  | "closed"
  | "spam"
  | "cancelled"
export type HealthKind = "treatment" | "observation" | "checkup" | "vet_visit"
export type FlockMovementType =
  | "opening"
  | "addition"
  | "mortality"
  | "sale"
  | "transfer_out"
  | "transfer_in"
  | "adjustment"
export type SyncStatus =
  | "pending"
  | "syncing"
  | "synced"
  | "failed"
  | "conflict_review"
export type ExpenseCategory =
  | "feed"
  | "medication"
  | "bird_purchase"
  | "transport"
  | "staff"
  | "utilities"
  | "repairs"
  | "packaging"
  | "other"
export type InventoryCategory =
  | "feed"
  | "medication"
  | "equipment"
  | "cleaning"
  | "packaging"
  | "other"

export interface Session {
  name: string
  role: Role
  userId?: string
  email?: string
  mode?: "supabase" | "demo"
}

export interface Settings {
  farmName: string
  tagline: string
  phone: string
  whatsapp: string
  email: string
  address: string
  city: string
  state: string
  showPrices: boolean
  lowFeedKg: number
  mortalityAlertPct?: number
  rcNumber?: string
  showRcNumber?: boolean
  publicEggsStatus?: string
  publicBirdsStatus?: string
  publicAvailabilityNote?: string
}

export interface House {
  id: string
  name: string
  code: string
  capacity: number
  active: boolean
  locationDescription?: string
  useType?: string
  notes?: string
}

export interface Batch {
  id: string
  code: string
  name: string
  type: PoultryType
  breed: string
  houseId: string
  initialQty: number
  arrivalDate: string
  ageAtArrivalDays: number
  supplierId?: string
  purchaseCost: number
  status: BatchStatus
  notes?: string
}

export interface FlockMovement {
  id: string
  date: string
  at: string
  batchId: string
  houseId: string
  toHouseId?: string
  type: FlockMovementType
  /** Signed delta: positive for opening/addition/transfer_in, negative for mortality/sale/transfer_out */
  qty: number
  reason: string
  actor: string
  sourceId?: string
}

export interface MortalityRecord {
  id: string
  date: string
  batchId: string
  qty: number
  reason: string
  observations: string
  reportedBy: string
}

export interface EggRecord {
  id: string
  date: string
  houseId: string
  batchId: string
  total: number
  broken: number
  dirty: number
  rejected: number
  notes: string
  recordedBy: string
}

export interface EggAdjustment {
  id: string
  date: string
  delta: number
  reason: string
  by: string
}

export interface EggUnit {
  id: string
  name: string
  unit: string
  eggsPerUnit: number
  price: number
  active: boolean
}

export interface FeedProduct {
  id: string
  name: string
  bagSizeKg: number
  openingKg: number
  minKg: number
}

export interface FeedPurchase {
  id: string
  date: string
  productId: string
  bags: number
  qtyKg: number
  costPerBag: number
  supplierId?: string
  paid: boolean
  amountPaid?: number
  notes: string
}

export interface FeedIssue {
  id: string
  date: string
  productId: string
  qtyKg: number
  batchId?: string
  houseId?: string
  reason: string
  issuedBy: string
}

export interface HealthRecord {
  id: string
  date: string
  batchId: string
  kind: HealthKind
  title: string
  description: string
  medication: string
  dosage: string
  cost: number
  vet: string
}

export interface Vaccination {
  id: string
  batchId: string
  vaccine: string
  scheduledDate: string
  administeredDate?: string
  notes: string
}

export interface InventoryItem {
  id: string
  name: string
  category: InventoryCategory
  unit: string
  openingQty: number
  minQty: number
  location: string
}

export interface InventoryMovement {
  id: string
  date: string
  itemId: string
  delta: number
  reason: string
  by: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  address: string
  type: "individual" | "retailer" | "wholesaler" | "restaurant"
  notes: string
}

export interface Supplier {
  id: string
  name: string
  phone: string
  address: string
  products: string
  notes: string
}

export interface SaleItem {
  id: string
  kind: "egg" | "bird"
  description: string
  unit: string
  qty: number
  unitPrice: number
  lineTotal: number
  eggsPerUnit?: number
  batchId?: string
}

export interface Sale {
  id: string
  number: string
  date: string
  customerId?: string
  customerName: string
  customerPhone: string
  items: SaleItem[]
  subtotal: number
  discount: number
  total: number
  amountPaidAtSale: number
  initialPaymentStatus?: PaymentStatus
  method: PaymentMethod
  status: SaleStatus
  notes: string
  recordedBy: string
  idempotencyKey?: string
  voidReason?: string
}

export interface Payment {
  id: string
  saleId: string
  date: string
  amount: number
  method: PaymentMethod
  status?: PaymentStatus
  reference: string
  receivedBy: string
}

export interface SupplierPayment {
  id: string
  purchaseId: string
  supplierId: string
  date: string
  amount: number
  method: PaymentMethod
  reference: string
  paidBy: string
}

export interface Expense {
  id: string
  ref: string
  date: string
  category: ExpenseCategory
  description: string
  amount: number
  method: PaymentMethod
  payee: string
  batchId?: string
  notes: string
  recordedBy: string
  sourceType?: "feed_purchase" | "bird_purchase" | "inventory_purchase"
  sourceId?: string
}

export interface Purchase {
  id: string
  ref: string
  date: string
  type: "feed" | "birds" | "inventory"
  description: string
  supplierId?: string
  total: number
  paid: boolean
  amountPaid?: number
  expenseId?: string
}

export interface OrderFollowUp {
  id: string
  at: string
  by: string
  note: string
}

export interface Order {
  id: string
  ref: string
  name: string
  phone: string
  email: string
  product: string
  quantity: number
  unit: string
  preference: "delivery" | "pickup" | "either"
  message: string
  status: OrderStatus
  assignee?: string
  followUps?: OrderFollowUp[]
  convertedSaleId?: string
  createdAt: string
}

export interface Employee {
  id: string
  name: string
  phone: string
  role: Role
  hiredOn: string
  active: boolean
}

export interface StaffAccount {
  id: string
  fullName: string
  email: string
  phone: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface DailyTask {
  id: string
  title: string
  description: string
  done: boolean
  role?: Role
}

export interface ActivityLog {
  id: string
  at: string
  actor: string
  role: Role
  action: string
  module: string
  details: string
}

export interface SyncItem {
  id: string
  idempotencyKey: string
  module: string
  summary: string
  status: SyncStatus
  createdAt: string
  syncedAt?: string
  actor: string
  deviceId: string
  payloadVersion: number
  payload?: Record<string, unknown>
  errorMessage?: string
  conflictReason?: string
}

export interface DailyReport {
  id: string
  date: string
  submittedBy: string
  role: Role
  tasksDone: number
  tasksTotal: number
  notes?: string
  submittedAt: string
}

export interface FarmState {
  settings: Settings
  houses: House[]
  batches: Batch[]
  flockMovements: FlockMovement[]
  mortality: MortalityRecord[]
  eggProduction: EggRecord[]
  eggAdjustments: EggAdjustment[]
  eggUnits: EggUnit[]
  feedProducts: FeedProduct[]
  feedPurchases: FeedPurchase[]
  feedIssues: FeedIssue[]
  healthRecords: HealthRecord[]
  vaccinations: Vaccination[]
  inventoryItems: InventoryItem[]
  inventoryMovements: InventoryMovement[]
  customers: Customer[]
  suppliers: Supplier[]
  sales: Sale[]
  payments: Payment[]
  supplierPayments: SupplierPayment[]
  expenses: Expense[]
  purchases: Purchase[]
  orders: Order[]
  employees: Employee[]
  tasks: DailyTask[]
  dailyReports: DailyReport[]
  activity: ActivityLog[]
  syncQueue: SyncItem[]
}

export interface NewBatchInput {
  name: string
  type: PoultryType
  breed: string
  initialQty: number
  arrivalDate: string
  houseId: string
  supplierId?: string
  unitCost: number
}

export interface NewEggProductionInput {
  date: string
  houseId: string
  batchId: string
  total: number
  broken: number
  dirty: number
  rejected: number
  notes: string
}

export interface NewSaleItemInput {
  kind: "egg" | "bird"
  eggUnitId?: string
  batchId?: string
  qty: number
  unitPrice: number
}

export interface NewSaleInput {
  customerId?: string
  customerName: string
  customerPhone: string
  items: NewSaleItemInput[]
  discount: number
  amountPaid: number
  method: PaymentMethod
  paymentConfirmed?: boolean
  notes: string
}
