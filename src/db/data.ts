// All editor sessions begin from these same small, fictional records.
export const seed = `PRAGMA foreign_keys = ON;
CREATE TABLE customers(id INTEGER PRIMARY KEY,name TEXT NOT NULL,city TEXT NOT NULL);
INSERT INTO customers VALUES (1,'Ada','Lima'),(2,'Bo','Oslo'),(3,'Cy','Lima'),(4,'Dee','Pune');
CREATE TABLE orders(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),total INTEGER CHECK(total>=0),status TEXT NOT NULL,day INTEGER NOT NULL);
INSERT INTO orders VALUES (101,1,30,'paid',1),(102,1,50,'paid',3),(103,2,20,'open',1),
 (104,3,50,'paid',2),(105,3,NULL,'open',4),(106,NULL,10,'paid',5);
CREATE TABLE items(order_id INTEGER REFERENCES orders(id),sku TEXT,qty INTEGER NOT NULL CHECK(qty>0),PRIMARY KEY(order_id,sku)) WITHOUT ROWID;
INSERT INTO items VALUES(101,'tea',2),(101,'cup',1),(102,'tea',5),(103,'cup',2),(104,'tea',5);
CREATE TABLE stock(sku TEXT PRIMARY KEY NOT NULL,units INTEGER NOT NULL CHECK(units>=0),version INTEGER NOT NULL);
INSERT INTO stock VALUES('tea',5,1),('cup',3,1);
CREATE TABLE events(seq INTEGER PRIMARY KEY,tx TEXT,op TEXT,delta INTEGER);
INSERT INTO events VALUES(1,'A','write',-2),(2,'A','commit',0),(3,'B','write',-1),(4,'C','write',3),(5,'C','commit',0);
CREATE TABLE replicas(site TEXT PRIMARY KEY NOT NULL,applied INTEGER,ms INTEGER);
INSERT INTO replicas VALUES('East',100,40),('West',98,8),('North',95,4);`
export const tables = ['customers', 'orders', 'items', 'stock', 'events', 'replicas']
export type Grid = { columns: string[]; rows: string[][]; clipped: boolean }
export type Output = { sets: Grid[]; changes: number; error?: string }
