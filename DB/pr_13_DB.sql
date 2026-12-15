
-- ПОДГОТОВКА
CREATE TABLE accounts (
    id INT PRIMARY KEY,
    owner VARCHAR(100) NOT NULL,
    balance NUMERIC(10, 2) NOT NULL CHECK (balance >= 0)
);

INSERT INTO accounts (id, owner, balance) VALUES
(1, 'Иван', 1000.00),
(2, 'Мария', 2500.00);


-- ЗАДАНИЕ 1:

-- СЕССИЯ 1:
BEGIN ISOLATION LEVEL READ COMMITTED;
SELECT * FROM accounts WHERE id = 1 FOR UPDATE;

-- СЕССИЯ 2:
BEGIN ISOLATION LEVEL READ COMMITTED;
SELECT balance FROM accounts WHERE id = 1;
UPDATE accounts SET balance = balance - 200 WHERE id = 1;

-- СЕССИЯ 1:
UPDATE accounts SET balance = 1100.00 WHERE id = 1;
COMMIT;

-- СЕССИЯ 2:
COMMIT;
SELECT * FROM accounts WHERE id = 1;


-- ЗАДАНИЕ 2:

-- Восстановление балансов (одна сессия):
UPDATE accounts
SET balance = CASE id
    WHEN 1 THEN 1000.00
    WHEN 2 THEN 2500.00
END
WHERE id IN (1, 2);
COMMIT;

-- СЕССИЯ 1:
BEGIN ISOLATION LEVEL READ COMMITTED;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;

-- СЕССИЯ 2:
BEGIN ISOLATION LEVEL READ COMMITTED;
UPDATE accounts SET balance = balance - 300 WHERE id = 2;

-- СЕССИЯ 1:
UPDATE accounts SET balance = balance + 500 WHERE id = 2;

-- СЕССИЯ 2:
UPDATE accounts SET balance = balance + 300 WHERE id = 1;
-- Ошибка 40P01 в одной из сессий.
-- В сессии с ошибкой:
ROLLBACK;

-- В другой сессии:
COMMIT;

-- Проверка:
SELECT * FROM accounts WHERE id IN (1, 2);