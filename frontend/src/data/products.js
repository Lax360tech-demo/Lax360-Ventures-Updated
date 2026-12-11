/**
 * LAX360 Ventures — 64 Software Products Catalogue
 * ---------------------------------------------------------------------------
 * TYPE 2 — Private Software Products (Request Demo Workflow Only)
 * Authentic products sourced from lax360.in are marked `contentStatus: 'authentic'`.
 * Remaining slots are structured with `contentStatus: 'ready-for-entry'` so
 * final product copy can be populated without modifying any UI components.
 */

export const PRODUCT_CATEGORIES = [
  'All Categories',
  'Healthcare Management',
  'Clinic Management',
  'Hospital Management',
  'Pharmacy Management',
  'Retail Management',
  'Billing & POS',
  'Inventory Management',
  'Restaurant & Hotel Management',
  'Education Management',
  'Business Management',
  'Other Business Solutions',
];

const CATEGORY_META = {
  'Healthcare Management': {
    codePrefix: 'HLT',
    tone: '#1B4332',
    suitableFor: ['Diagnostic Centers', 'Multi-Specialty Practices', 'Health Networks'],
    defaultFeatures: [
      'Centralized patient health records & visit history',
      'Appointment scheduling & automated reminders',
      'Role-based clinical & administrative access',
      'Structured billing & compliance reporting',
    ],
    defaultBenefits: [
      'Reduces administrative intake time across care teams',
      'Improves patient record accuracy and continuity',
      'Ready for custom integration with lab and billing systems',
    ],
  },
  'Clinic Management': {
    codePrefix: 'CLN',
    tone: '#214E3A',
    suitableFor: ['Outpatient Clinics', 'Dental & Eye Clinics', 'Specialty Practices'],
    defaultFeatures: [
      'Doctor roster, slot scheduling & queue management',
      'Digital prescriptions & consultation notes',
      'Patient registration & visit billing',
      'SMS/WhatsApp appointment confirmations',
    ],
    defaultBenefits: [
      'Shortens waiting room bottlenecks',
      'Keeps doctor schedules and patient follow-ups organized',
      'Streamlines front-desk billing and daily reconciliations',
    ],
  },
  'Hospital Management': {
    codePrefix: 'HSP',
    tone: '#1E3A4C',
    suitableFor: ['General Hospitals', 'Nursing Homes', 'Specialty Care Centers'],
    defaultFeatures: [
      'OPD & IPD admission, bed & ward allocation',
      'Doctor rounds, nursing notes & discharge summaries',
      'Departmental billing & insurance desk coordination',
      'Lab, radiology & pharmacy order routing',
    ],
    defaultBenefits: [
      'Unifies clinical and administrative departments in one system',
      'Improves bed turnover visibility and discharge speed',
      'Maintains auditable hospital-wide operational logs',
    ],
  },
  'Pharmacy Management': {
    codePrefix: 'PHM',
    tone: '#2C4A3E',
    suitableFor: ['Retail Pharmacies', 'Hospital Dispensaries', 'Medical Distributors'],
    defaultFeatures: [
      'Batch, expiry date & rack-level stock tracking',
      'Fast barcode & prescription-linked billing',
      'Low-stock & near-expiry automated alerts',
      'Supplier purchase orders & GST return summaries',
    ],
    defaultBenefits: [
      'Prevents dead stock and expired inventory losses',
      'Accelerates counter checkout accuracy',
      'Simplifies GST & regulatory stock reporting',
    ],
  },
  'Retail Management': {
    codePrefix: 'RTL',
    tone: '#3A3F4B',
    suitableFor: ['Single & Multi-Store Retailers', 'Apparel & Lifestyle', 'Supermarkets'],
    defaultFeatures: [
      'Multi-branch catalog, pricing & tax rules',
      'Customer loyalty profiles & purchase history',
      'Store-level sales analytics & shift closing',
      'Vendor procurement & stock transfer tracking',
    ],
    defaultBenefits: [
      'Gives store owners real-time visibility across outlets',
      'Improves repeat customer retention',
      'Standardizes pricing and promotions',
    ],
  },
  'Billing & POS': {
    codePrefix: 'POS',
    tone: '#2D3A3A',
    suitableFor: ['Retail Counters', 'Service Businesses', 'Wholesale & Distribution'],
    defaultFeatures: [
      'GST-compliant invoicing & thermal receipt printing',
      'Multi-payment modes (UPI, card, cash, split)',
      'Real-time stock deduction on every bill',
      'Daily cash register & tax summary exports',
    ],
    defaultBenefits: [
      'Speeds up checkout during peak hours',
      'Eliminates manual invoice calculation errors',
      'Keeps tax filings clean and audit-ready',
    ],
  },
  'Inventory Management': {
    codePrefix: 'INV',
    tone: '#4A443B',
    suitableFor: ['Warehouses', 'Distributors', 'Manufacturing Units'],
    defaultFeatures: [
      'Multi-warehouse SKU & bin location tracking',
      'Automated reorder thresholds & purchase orders',
      'Goods receipt notes (GRN) & stock adjustments',
      'Stock valuation & movement audit trail',
    ],
    defaultBenefits: [
      'Prevents stockouts and over-purchasing',
      'Improves warehouse dispatch accuracy',
      'Provides clear visibility into working capital',
    ],
  },
  'Restaurant & Hotel Management': {
    codePrefix: 'RHM',
    tone: '#5A3E36',
    suitableFor: ['Restaurants & Cafes', 'Boutique Hotels', 'Cloud Kitchens'],
    defaultFeatures: [
      'Table layout, KOT routing & kitchen display sync',
      'Room booking, check-in/out & housekeeping status',
      'Split billing, takeaway & delivery order tracking',
      'Menu engineering & daily F&B cost reports',
    ],
    defaultBenefits: [
      'Reduces order errors between front-of-house and kitchen',
      'Improves table turnover and guest satisfaction',
      'Centralizes room and dining billing',
    ],
  },
  'Education Management': {
    codePrefix: 'EDU',
    tone: '#2B4257',
    suitableFor: ['Schools & Colleges', 'Training Institutes', 'Coaching Centers'],
    defaultFeatures: [
      'Student admissions, batches & attendance tracking',
      'Course modules, assignments & progress dashboards',
      'Fee scheduling, receipts & due reminders',
      'Faculty timetables & examination records',
    ],
    defaultBenefits: [
      'Streamlines academic and administrative workflows',
      'Gives learners and faculty clear progress visibility',
      'Automates fee follow-ups and attendance reporting',
    ],
  },
  'Business Management': {
    codePrefix: 'BIZ',
    tone: '#1B4332',
    suitableFor: ['Growing SMEs', 'Service Agencies', 'Enterprise Teams'],
    defaultFeatures: [
      'Centralized workspace with role-based permissions',
      'Operational dashboards & exportable reports',
      'Automated notifications & approval workflows',
      'API & webhook readiness for external tools',
    ],
    defaultBenefits: [
      'Replaces fragmented spreadsheets with structured systems',
      'Improves team accountability and turnaround speed',
      'Scales smoothly as departments grow',
    ],
  },
  'Other Business Solutions': {
    codePrefix: 'SOL',
    tone: '#3D405B',
    suitableFor: ['Startups', 'Developers', 'Specialized Enterprises'],
    defaultFeatures: [
      'Modular architecture built for custom workflows',
      'Secure authentication & audit logging',
      'Configurable integrations & webhook triggers',
      'Dedicated deployment & support options',
    ],
    defaultBenefits: [
      'Adapts to specialized industry requirements',
      'Reduces custom engineering lead time',
      'Backed by LAX360 engineering & automation teams',
    ],
  },
};

/**
 * Authentic products documented on lax360.in
 */
const AUTHENTIC_PRODUCTS = [
  {
    id: 'lax360-business-crm',
    name: 'LAX360 Business CRM',
    category: 'Business Management',
    shortDescription:
      'End-to-end lead, customer, and sales pipeline management platform built for growing B2B and service teams.',
    contentStatus: 'authentic',
    features: [
      'Lead capture, qualification & stage-by-stage pipeline tracking',
      'Customer interaction timeline & follow-up reminders',
      'Sales team assignment & conversion analytics',
      'Automated WhatsApp and email notification hooks',
    ],
    benefits: [
      'Prevents lead leakage across sales representatives',
      'Provides clear visibility into monthly revenue pipelines',
      'Connects seamlessly with LAX360 workflow automation',
    ],
    suitableFor: ['B2B Sales Teams', 'Service Agencies', 'Growing Enterprises'],
  },
  {
    id: 'lax360-smart-billing-pos',
    name: 'LAX360 Smart Billing & POS',
    category: 'Billing & POS',
    shortDescription:
      'Multi-category billing and point-of-sale software with GST invoicing, counter checkout, and real-time stock tracking.',
    contentStatus: 'authentic',
    features: [
      'Fast GST-compliant invoice generation & thermal printing',
      'Multi-category product catalog & barcode support',
      'Real-time stock deduction & low-inventory alerts',
      'Daily sales, tax & payment-mode reconciliation',
    ],
    benefits: [
      'Accelerates counter billing with minimal training',
      'Keeps inventory and GST records synchronized automatically',
      'Supports single-store and multi-counter retail operations',
    ],
    suitableFor: ['Retail Stores', 'Supermarkets', 'Wholesale Counters'],
  },
  {
    id: 'lax360-clinic-management',
    name: 'LAX360 Clinic Management',
    category: 'Clinic Management',
    shortDescription:
      'Integrated clinic operations platform covering patient records, doctor management, appointments, and consultation billing.',
    contentStatus: 'authentic',
    features: [
      'Digital patient registration & longitudinal visit history',
      'Doctor schedule management & appointment booking',
      'Prescription & clinical note templates',
      'Integrated consultation & procedure billing',
    ],
    benefits: [
      'Streamlines front-desk check-in and queue flow',
      'Gives doctors instant access to prior patient visits',
      'Eliminates paper-based record errors',
    ],
    suitableFor: ['Outpatient Clinics', 'Polyclinics', 'Specialty Medical Practices'],
  },
  {
    id: 'lax360-hr-employee-management',
    name: 'LAX360 HR & Employee Management',
    category: 'Business Management',
    shortDescription:
      'Comprehensive workforce system handling employee records, attendance tracking, leave management, shifts, payroll, and performance.',
    contentStatus: 'authentic',
    features: [
      'Centralized employee directory & document vault',
      'Attendance, shift scheduling & leave approval workflows',
      'Automated payroll calculation & payslip generation',
      'Performance review cycles & KPI tracking',
    ],
    benefits: [
      'Reduces monthly payroll processing time significantly',
      'Provides transparent leave and attendance records',
      'Scales from small teams to multi-branch organizations',
    ],
    suitableFor: ['SMEs', 'Multi-Branch Companies', 'HR & Operations Teams'],
  },
  {
    id: 'lax360-project-management',
    name: 'LAX360 Project Management',
    category: 'Business Management',
    shortDescription:
      'Collaborative task and project workspace with milestone deadlines, file sharing, and real-time progress tracking.',
    contentStatus: 'authentic',
    features: [
      'Project boards, task assignments & milestone deadlines',
      'Centralized file sharing & contextual comments',
      'Team workload & delivery progress tracking',
      'Automated status alerts for upcoming due dates',
    ],
    benefits: [
      'Keeps cross-functional teams aligned on deliverables',
      'Improves on-time project completion rates',
      'Replaces scattered chat threads with structured tracking',
    ],
    suitableFor: ['Software Teams', 'Agencies', 'Operations Departments'],
  },
  {
    id: 'lax360-workflow-automation',
    name: 'LAX360 Workflow Automation',
    category: 'Business Management',
    shortDescription:
      'Visual workflow automation platform integrating n8n, application webhooks, WhatsApp, and AI agent triggers.',
    contentStatus: 'authentic',
    features: [
      'Visual trigger-and-action workflow orchestration',
      'Native n8n, webhook & REST API connectors',
      'AI agent triggers for enquiry drafting & document sorting',
      'WhatsApp & email automated notification pipelines',
    ],
    benefits: [
      'Eliminates repetitive manual data entry across apps',
      'Speeds up customer response times automatically',
      'Connects legacy tools with modern AI capabilities',
    ],
    suitableFor: ['Operations Teams', 'Customer Support', 'Digital-First Enterprises'],
  },
  {
    id: 'lax360-learning-platform',
    name: 'LAX360 Learning Platform',
    category: 'Education Management',
    shortDescription:
      'Online course management and learning portal featuring structured modules, student dashboards, and progress tracking.',
    contentStatus: 'authentic',
    features: [
      'Structured course & curriculum builder',
      'Dedicated student dashboards & progress analytics',
      'Assignments, assessments & completion tracking',
      'Cohort management for workshops and certifications',
    ],
    benefits: [
      'Delivers consistent learning experiences at scale',
      'Tracks learner engagement and completion clearly',
      'Ideal for both academic institutes and corporate training',
    ],
    suitableFor: ['Training Institutes', 'Colleges', 'Corporate L&D Teams'],
  },
  {
    id: 'lax360-api-hub',
    name: 'LAX360 API Hub',
    category: 'Other Business Solutions',
    shortDescription:
      'Headless SaaS and ready-to-integrate API suite spanning authentication, billing, bookings, CRM, notifications, and AI.',
    contentStatus: 'authentic',
    features: [
      'Pre-built APIs for auth, billing, bookings & CRM',
      'Notification & AI service endpoints',
      'Reusable backend logic for web and mobile apps',
      'Webhook events & developer integration keys',
    ],
    benefits: [
      'Cuts months of backend boilerplate development',
      'Ensures consistent business logic across platforms',
      'Designed for startups and enterprise engineering teams',
    ],
    suitableFor: ['SaaS Startups', 'Product Engineering Teams', 'System Integrators'],
  },
];

/**
 * Structured catalogue blueprint for remaining slots (Total = 64 products)
 * Ready for final LAX360 product naming & copy entry without code changes.
 */
const CATALOGUE_SLOTS = [
  // Healthcare Management (5)
  ['Healthcare Management', 'Healthcare Suite — Patient Portal & EHR'],
  ['Healthcare Management', 'Healthcare Suite — Diagnostic Lab Information'],
  ['Healthcare Management', 'Healthcare Suite — Teleconsultation & Follow-Up'],
  ['Healthcare Management', 'Healthcare Suite — Radiology & Imaging Workflow'],
  ['Healthcare Management', 'Healthcare Suite — Health Camp & Screening'],

  // Clinic Management (5 more + 1 authentic = 6)
  ['Clinic Management', 'Clinic Suite — Dental Practice Management'],
  ['Clinic Management', 'Clinic Suite — Ophthalmology & Optical Clinic'],
  ['Clinic Management', 'Clinic Suite — Physiotherapy & Rehab Tracker'],
  ['Clinic Management', 'Clinic Suite — Dermatology & Aesthetics Clinic'],
  ['Clinic Management', 'Clinic Suite — Multi-Branch Polyclinic Desk'],

  // Hospital Management (6)
  ['Hospital Management', 'Hospital Suite — OPD & Token Queue System'],
  ['Hospital Management', 'Hospital Suite — IPD Ward & Bed Management'],
  ['Hospital Management', 'Hospital Suite — Operation Theatre Scheduling'],
  ['Hospital Management', 'Hospital Suite — Insurance & TPA Billing Desk'],
  ['Hospital Management', 'Hospital Suite — Blood Bank & Emergency Desk'],
  ['Hospital Management', 'Hospital Suite — Hospital Asset & Maintenance'],

  // Pharmacy Management (5)
  ['Pharmacy Management', 'Pharmacy Suite — Retail Dispensary & Billing'],
  ['Pharmacy Management', 'Pharmacy Suite — Wholesale Pharma Distribution'],
  ['Pharmacy Management', 'Pharmacy Suite — Batch, Expiry & Recall Tracker'],
  ['Pharmacy Management', 'Pharmacy Suite — Hospital In-House Pharmacy'],
  ['Pharmacy Management', 'Pharmacy Suite — Multi-Store Pharmacy Chain'],

  // Retail Management (6)
  ['Retail Management', 'Retail Suite — Multi-Outlet Store Operations'],
  ['Retail Management', 'Retail Suite — Apparel & Footwear Size-Matrix'],
  ['Retail Management', 'Retail Suite — Supermarket & Grocery Operations'],
  ['Retail Management', 'Retail Suite — Electronics & Serial-Number Retail'],
  ['Retail Management', 'Retail Suite — Jewellery & Precious Metals'],
  ['Retail Management', 'Retail Suite — Customer Loyalty & Membership'],

  // Billing & POS (5 more + 1 authentic = 6)
  ['Billing & POS', 'Billing Suite — GST Invoicing & E-Way Bill'],
  ['Billing & POS', 'Billing Suite — Wholesale & B2B Order Billing'],
  ['Billing & POS', 'Billing Suite — Subscription & Recurring Billing'],
  ['Billing & POS', 'Billing Suite — Mobile Field Sales & Van POS'],
  ['Billing & POS', 'Billing Suite — Service Center & Job-Card Billing'],

  // Inventory Management (6)
  ['Inventory Management', 'Inventory Suite — Multi-Warehouse Stock Control'],
  ['Inventory Management', 'Inventory Suite — Purchase Order & Vendor Portal'],
  ['Inventory Management', 'Inventory Suite — Barcode & Batch Traceability'],
  ['Inventory Management', 'Inventory Suite — Raw Material & BOM Tracking'],
  ['Inventory Management', 'Inventory Suite — Inter-Branch Stock Transfer'],
  ['Inventory Management', 'Inventory Suite — Cold Storage & Perishables'],

  // Restaurant & Hotel Management (6)
  ['Restaurant & Hotel Management', 'Hospitality Suite — Fine Dining & Table POS'],
  ['Restaurant & Hotel Management', 'Hospitality Suite — Cloud Kitchen & Aggregator Sync'],
  ['Restaurant & Hotel Management', 'Hospitality Suite — Hotel Front Desk & PMS'],
  ['Restaurant & Hotel Management', 'Hospitality Suite — Banquet & Event Booking'],
  ['Restaurant & Hotel Management', 'Hospitality Suite — Bakery & QSR Counter POS'],
  ['Restaurant & Hotel Management', 'Hospitality Suite — Resort & Housekeeping Ops'],

  // Education Management (5 more + 1 authentic = 6)
  ['Education Management', 'Education Suite — School ERP & Parent Portal'],
  ['Education Management', 'Education Suite — College Campus & Exam Cell'],
  ['Education Management', 'Education Suite — Coaching & Test Series Portal'],
  ['Education Management', 'Education Suite — Fee Collection & Transport'],
  ['Education Management', 'Education Suite — Library & Hostel Management'],

  // Business Management (3 more + 4 authentic = 7)
  ['Business Management', 'Business Suite — Accounts, Ledger & Expense Ops'],
  ['Business Management', 'Business Suite — Field Force & Visit Tracking'],
  ['Business Management', 'Business Suite — Vendor & Procurement Portal'],

  // Other Business Solutions (4 more + 1 authentic = 5)
  ['Other Business Solutions', 'Enterprise Suite — Export Catalogue & B2B Portal'],
  ['Other Business Solutions', 'Enterprise Suite — Real Estate & Property CRM'],
  ['Other Business Solutions', 'Enterprise Suite — Logistics & Fleet Dispatch'],
  ['Other Business Solutions', 'Enterprise Suite — Custom Service Request Portal'],
];

const generatedProducts = CATALOGUE_SLOTS.map(([category, name], idx) => {
  const meta = CATEGORY_META[category];
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return {
    id: slug,
    code: `${meta.codePrefix}-${String(idx + 9).padStart(2, '0')}`,
    name,
    category,
    tone: meta.tone,
    shortDescription: `Structured ${category.toLowerCase()} software module designed for streamlined operations, reporting, and role-based team workflows. Ready for final LAX360 product specification.`,
    contentStatus: 'ready-for-entry',
    features: meta.defaultFeatures,
    benefits: meta.defaultBenefits,
    suitableFor: meta.suitableFor,
  };
});

const authenticWithCodes = AUTHENTIC_PRODUCTS.map((item, idx) => {
  const meta = CATEGORY_META[item.category];
  return {
    ...item,
    code: `${meta.codePrefix}-${String(idx + 1).padStart(2, '0')}`,
    tone: meta.tone,
  };
});

export const PRODUCTS = [...authenticWithCodes, ...generatedProducts];
