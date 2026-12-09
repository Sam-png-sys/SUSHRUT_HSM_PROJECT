// Sample OPD data shared by the billing pages. Replace with API calls later.

export const isoDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

export const fmtDate = (iso) => iso.split("-").reverse().join("-");

export const inr = (n) =>
  "₹" +
  Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const PATIENTS = [
  {
    uhid: "UHID-0001",
    opdNo: "OPD-1001",
    name: "Aarav Sharma",
    gender: "Male",
    age: 34,
    mobile: "9876500001",
    doctor: "Dr. Mehta",
    department: "General Medicine",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Pending",
    outstanding: 0,
    visitTime: "09:00",
  },
  {
    uhid: "UHID-0002",
    opdNo: "OPD-1002",
    name: "Priya Patil",
    gender: "Female",
    age: 29,
    mobile: "9876500002",
    doctor: "Dr. Khan",
    department: "General Medicine",
    tariff: "TPA",
    type: "Insurance",
    company: "Star Health",
    billingStatus: "Pending",
    outstanding: 1200,
    visitTime: "09:15",
  },
  {
    uhid: "UHID-0003",
    opdNo: "OPD-1003",
    name: "Rohan Deshmukh",
    gender: "Male",
    age: 45,
    mobile: "9876500003",
    doctor: "Dr. Rao",
    department: "Orthopedics",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Billed",
    outstanding: 0,
    visitTime: "09:30",
  },
  {
    uhid: "UHID-0004",
    opdNo: "OPD-1004",
    name: "Sneha Kulkarni",
    gender: "Female",
    age: 8,
    mobile: "9876500004",
    doctor: "Dr. Iyer",
    department: "Pediatrics",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Pending",
    outstanding: 0,
    visitTime: "09:45",
  },
  {
    uhid: "UHID-0005",
    opdNo: "OPD-1005",
    name: "Imran Shaikh",
    gender: "Male",
    age: 52,
    mobile: "9876500005",
    doctor: "Dr. Mehta",
    department: "General Medicine",
    tariff: "Corporate",
    type: "Corporate",
    company: "Bajaj Auto",
    billingStatus: "Billed",
    outstanding: 450,
    visitTime: "10:00",
  },
  {
    uhid: "UHID-0006",
    opdNo: "OPD-1006",
    name: "Kavita Joshi",
    gender: "Female",
    age: 31,
    mobile: "9876500006",
    doctor: "Dr. Nair",
    department: "Gynecology",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Pending",
    outstanding: 0,
    visitTime: "10:15",
  },
  {
    uhid: "UHID-0007",
    opdNo: "OPD-1007",
    name: "Vikram Chavan",
    gender: "Male",
    age: 60,
    mobile: "9876500007",
    doctor: "Dr. Rao",
    department: "Orthopedics",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Billed",
    outstanding: 0,
    visitTime: "10:30",
  },
  {
    uhid: "UHID-0008",
    opdNo: "OPD-0990",
    name: "Neha Bhosale",
    gender: "Female",
    age: 6,
    mobile: "9876500008",
    doctor: "Dr. Iyer",
    department: "Pediatrics",
    tariff: "General",
    type: "Cash",
    company: "—",
    billingStatus: "Billed",
    outstanding: 0,
    visitTime: "11:00",
  },
];

export const SERVICES = [
  { name: "OPD Consultation", price: 500, tax: 0 },
  { name: "Follow-up Consultation", price: 300, tax: 0 },
  { name: "CBC Blood Test", price: 450, tax: 0 },
  { name: "X-Ray Chest", price: 700, tax: 0 },
  { name: "ECG", price: 350, tax: 0 },
  { name: "Ultrasound Abdomen", price: 1200, tax: 0 },
  { name: "Dressing", price: 250, tax: 5 },
  { name: "Physiotherapy Session", price: 600, tax: 0 },
  { name: "Pharmacy Medicines", price: 800, tax: 5 },
  { name: "Vaccination", price: 400, tax: 0 },
];

export const AUTHORITIES = ["Medical Superintendent", "Hospital Administrator", "Billing Manager"];

export const findPatient = (uhid) => PATIENTS.find((p) => p.uhid === uhid);

export const searchPatients = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return PATIENTS.filter((p) =>
    `${p.name} ${p.uhid} ${p.opdNo} ${p.mobile}`.toLowerCase().includes(s),
  );
};

// total = sum of lines, tax = per-line tax, net = total + tax - concession
export const calcBill = (services, concession = 0) => {
  const total = services.reduce((a, s) => a + s.qty * s.price, 0);
  const tax = services.reduce((a, s) => a + (s.qty * s.price * (s.tax || 0)) / 100, 0);
  const gross = total + tax;
  return { total, tax, gross, net: Math.max(gross - concession, 0) };
};

// Net value of one service line after its share of the bill concession
export const lineNet = (bill, line) => {
  const { gross, net } = calcBill(bill.services, bill.concession);
  const lineGross = line.qty * line.price * (1 + (line.tax || 0) / 100);
  return gross ? lineGross * (net / gross) : 0;
};

const svc = (name, qty = 1) => {
  const s = SERVICES.find((x) => x.name === name);
  return { name, qty, price: s.price, tax: s.tax, refunded: false };
};

export const makeBills = () => [
  {
    billNo: "B-24001",
    uhid: "UHID-0001",
    date: isoDate(0),
    services: [svc("OPD Consultation"), svc("CBC Blood Test")],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24002",
    uhid: "UHID-0003",
    date: isoDate(0),
    services: [svc("OPD Consultation"), svc("X-Ray Chest"), svc("Dressing", 2)],
    concession: 100,
    status: "Paid",
  },
  {
    billNo: "B-24003",
    uhid: "UHID-0005",
    date: isoDate(-1),
    services: [svc("Follow-up Consultation"), svc("ECG"), svc("Pharmacy Medicines")],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24004",
    uhid: "UHID-0007",
    date: isoDate(-1),
    services: [svc("OPD Consultation"), svc("Physiotherapy Session", 3)],
    concession: 250,
    status: "Paid",
  },
  {
    billNo: "B-24005",
    uhid: "UHID-0002",
    date: isoDate(-2),
    services: [svc("OPD Consultation"), svc("Ultrasound Abdomen")],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24006",
    uhid: "UHID-0008",
    date: isoDate(-3),
    services: [svc("Follow-up Consultation"), svc("Vaccination", 2)],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24007",
    uhid: "UHID-0001",
    date: isoDate(-5),
    services: [svc("Follow-up Consultation"), svc("ECG")],
    concession: 50,
    status: "Paid",
  },
  {
    billNo: "B-24008",
    uhid: "UHID-0003",
    date: isoDate(-6),
    services: [svc("X-Ray Chest"), svc("Dressing")],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24009",
    uhid: "UHID-0005",
    date: isoDate(-9),
    services: [svc("OPD Consultation"), svc("CBC Blood Test"), svc("Pharmacy Medicines", 2)],
    concession: 0,
    status: "Paid",
  },
  {
    billNo: "B-24010",
    uhid: "UHID-0007",
    date: isoDate(-12),
    services: [svc("Physiotherapy Session", 2)],
    concession: 0,
    status: "Paid",
  },
];
