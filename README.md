# SCMS — Supply Chain Management System
**National Practical Exam 2026**

> Rename the outer folder to `FirstName_LastName_National_Practical_Exam_2026` using your real names.

## Folder structure
```
Student_Name_National_Practical_Exam_2026/
├── ERD/                  ERD diagram (PNG) using rectangles, diamonds, ovals
├── database/scms.sql     MySQL script to create SCMS database
├── backend-project/      Node.js + Express + MySQL REST API
└── frontend-project/     React.js + Tailwind CSS + Axios
```

## 1. Database setup (MySQL)
```bash
mysql -u root -p < database/scms.sql
```
Default user account created: **admin / admin123**

## 2. Backend
```bash
cd backend-project
npm install
npm start
```
Runs on http://localhost:5000  
Edit `db.js` to set your MySQL `user` / `password`.

## 3. Frontend
```bash
cd frontend-project
npm install
npm run dev
```
Runs on http://localhost:5173

## Features
- **Login** page (username/password from `users` table)
- **Supplier** page — Insert + list
- **Shipment** page — Insert / Update / Delete / Retrieve (full CRUD)
- **Delivery** page — Insert / Update / Delete / Retrieve (full CRUD)
- **Reports** page — Daily / Weekly / Monthly reports for suppliers, shipments, deliveries (printable)
- **Logout** button on the navbar
- Fully responsive (Tailwind CSS)

## ERD (Entity Relationship Diagram)
See `ERD/SCMS_ERD.png`.

Relationships:
- **Supplier** (1) ── *makes* ── (M) **Shipment**
- **Shipment** (1) ── *has* ── (M) **Delivery**

Primary keys: `supplierCode`, `shipmentNumber`, `deliveryCode`  
Foreign keys: `Shipment.supplierCode` → `Supplier.supplierCode`,
`Delivery.shipmentNumber` → `Shipment.shipmentNumber`
