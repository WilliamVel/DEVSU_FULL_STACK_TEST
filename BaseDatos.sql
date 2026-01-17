-- 1. Cleanup
DROP TABLE IF EXISTS movement;
DROP TABLE IF EXISTS account;
DROP TABLE IF EXISTS client;
DROP TABLE IF EXISTS person;

-- 2. Base Table: Person
CREATE TABLE person (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  gender VARCHAR(20) NOT NULL,
  age INT NOT NULL,
  identification VARCHAR(50) NOT NULL UNIQUE,
  address VARCHAR(200),
  phone VARCHAR(50) NOT NULL
);

-- 3. Table Client
CREATE TABLE client (
  id BIGINT PRIMARY KEY REFERENCES person(id) ON DELETE CASCADE,
  client_id VARCHAR(36) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  status BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Table Account
CREATE TABLE account (
  id BIGSERIAL PRIMARY KEY,
  number VARCHAR(50) NOT NULL UNIQUE,
  type VARCHAR(20) NOT NULL,
  initial_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  current_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  status BOOLEAN NOT NULL DEFAULT TRUE,
  client_id BIGINT NOT NULL REFERENCES client(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (type IN ('SAVINGS', 'CHECKING'))
);

-- 5. Table Movement
CREATE TABLE movement (
  id BIGSERIAL PRIMARY KEY,
  date TIMESTAMPTZ NOT NULL DEFAULT now(),
  movement_type VARCHAR(20) NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  balance NUMERIC(18,2) NOT NULL,
  account_id BIGINT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
  CHECK (movement_type IN ('DEBIT', 'CREDIT'))
);

CREATE INDEX idx_person_identification ON person (identification);
CREATE INDEX idx_client_uuid ON client (client_id);
CREATE INDEX idx_account_client ON account (client_id);
CREATE INDEX idx_movement_account_date ON movement (account_id, date DESC);

-- DATA

-- Persons
INSERT INTO person (id, name, gender, age, identification, address, phone) VALUES 
(1, 'Jose Lema', 'Male', 30, '1234567890', 'Otavalo sn y principal', '098254785'),
(2, 'Marianela Montalvo', 'Female', 25, '1234567891', 'Amazonas y NNUU', '097548965'),
(3, 'Juan Osorio', 'Male', 28, '1234567892', '13 junio y Equinoccial', '098874587');

-- Reset sequence for person
SELECT setval('person_id_seq', (SELECT MAX(id) FROM person));

-- Clients
INSERT INTO client (id, client_id, password, status) VALUES 
(1, 'c1a4e5d6-0b1a-4c1a-8e1a-0b1a4c1a8e1a', '1234', TRUE),
(2, 'c2a4e5d6-0b1a-4c1a-8e1a-0b1a4c1a8e1b', '5678', TRUE),
(3, 'c3a4e5d6-0b1a-4c1a-8e1a-0b1a4c1a8e1c', '1245', TRUE);

-- Accounts
INSERT INTO account (id, number, type, initial_balance, current_balance, status, client_id, created_at) VALUES 
(1, '478758', 'SAVINGS', 2000.00, 2000.00, TRUE, 1, now()),
(2, '225487', 'CHECKING', 100.00, 100.00, TRUE, 2, now()),
(3, '495878', 'SAVINGS', 0.00, 0.00, TRUE, 3, now()),
(4, '496825', 'SAVINGS', 540.00, 540.00, TRUE, 2, now());

SELECT setval('account_id_seq', (SELECT MAX(id) FROM account));

-- Movements
-- Account 1: Debit 575 -> 1425
INSERT INTO movement (date, movement_type, amount, balance, account_id) VALUES 
(now(), 'DEBIT', 575.00, 1425.00, 1);
UPDATE account SET current_balance = 1425.00 WHERE id = 1;

-- Account 2: Credit 600 -> 700
INSERT INTO movement (date, movement_type, amount, balance, account_id) VALUES 
(now(), 'CREDIT', 600.00, 700.00, 2);
UPDATE account SET current_balance = 700.00 WHERE id = 2;

-- Account 3: Credit 150 -> 150
INSERT INTO movement (date, movement_type, amount, balance, account_id) VALUES 
(now(), 'CREDIT', 150.00, 150.00, 3);
UPDATE account SET current_balance = 150.00 WHERE id = 3;

-- Account 4: Debit 540 -> 0
INSERT INTO movement (date, movement_type, amount, balance, account_id) VALUES 
(now(), 'DEBIT', 540.00, 0.00, 4);
UPDATE account SET current_balance = 0.00 WHERE id = 4;