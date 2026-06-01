-- ============================================================
-- SCMS (Supply Chain Management System) Database
-- ============================================================
DROP DATABASE IF EXISTS SCMS;
CREATE DATABASE SCMS;
USE SCMS;

-- Users table (for login)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

-- Supplier table
CREATE TABLE Supplier (
  supplierCode    VARCHAR(20)  PRIMARY KEY,
  supplierName    VARCHAR(100) NOT NULL,
  telephone       VARCHAR(20),
  address         VARCHAR(200),
  email           VARCHAR(100)
);

-- Shipment table (each shipment is made by ONE supplier)
CREATE TABLE Shipment (
  shipmentNumber  VARCHAR(20)  PRIMARY KEY,
  shipmentDate    DATE         NOT NULL,
  shipmentStatus  VARCHAR(30)  NOT NULL,
  destination     VARCHAR(150) NOT NULL,
  supplierCode    VARCHAR(20)  NOT NULL,
  FOREIGN KEY (supplierCode) REFERENCES Supplier(supplierCode)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- Delivery table (each delivery belongs to ONE shipment)
CREATE TABLE Delivery (
  deliveryCode      VARCHAR(20)  PRIMARY KEY,
  deliveryDate      DATE         NOT NULL,
  quantityDelivered INT          NOT NULL,
  deliveryStatus    VARCHAR(30)  NOT NULL,
  shipmentNumber    VARCHAR(20)  NOT NULL,
  FOREIGN KEY (shipmentNumber) REFERENCES Shipment(shipmentNumber)
    ON UPDATE CASCADE ON DELETE CASCADE
);

-- Default user (username: admin / password: admin123)
INSERT INTO users (username, password) VALUES ('admin', 'admin123');

-- ============================================================
-- SAMPLE DATA (optional — for quick testing of reports)
-- ============================================================
INSERT INTO Supplier VALUES
 ('SUP001','Kigali Logistics Ltd','+250788111222','KN 5 Ave, Kigali','info@kigalilog.rw'),
 ('SUP002','Rwanda Foods Co','+250788333444','Musanze','sales@rwfoods.rw'),
 ('SUP003','East Africa Traders','+250788555666','Huye','contact@eatraders.rw');

INSERT INTO Shipment VALUES
 ('SHP001', CURDATE(),                'In Transit','Kigali Warehouse','SUP001'),
 ('SHP002', CURDATE() - INTERVAL 3 DAY,'Delivered','Musanze Depot',   'SUP002'),
 ('SHP003', CURDATE() - INTERVAL 10 DAY,'Delivered','Huye Center',    'SUP003'),
 ('SHP004', CURDATE() - INTERVAL 20 DAY,'Cancelled','Rubavu Branch',  'SUP001');

INSERT INTO Delivery VALUES
 ('DEL001', CURDATE(),                  120,'Delivered','SHP001'),
 ('DEL002', CURDATE() - INTERVAL 2 DAY,  80,'Delivered','SHP002'),
 ('DEL003', CURDATE() - INTERVAL 9 DAY, 200,'Delivered','SHP003'),
 ('DEL004', CURDATE() - INTERVAL 15 DAY, 50,'Returned', 'SHP003');
