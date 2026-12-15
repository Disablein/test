CREATE TABLE products (
    product_id INT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL CHECK (quantity >= 0)
);

CREATE TABLE order_history (
    order_id SERIAL PRIMARY KEY,
    product_id INT NOT NULL,
    quantity_changed INT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);
--Задание 1:

BEGIN;

UPDATE products
SET quantity = quantity - 5
WHERE product_id = 1;

INSERT INTO order_history (product_id, quantity_changed)
VALUES (1, -5);

COMMIT;

-- Проверка:
SELECT * FROM products WHERE product_id = 1;
SELECT * FROM order_history WHERE product_id = 1;

--Задание 2:

BEGIN;

INSERT INTO order_history (product_id, quantity_changed)
VALUES (2, -100);

UPDATE products
SET quantity = quantity - 100
WHERE product_id = 2; -- Ошибка CHECK 23514

ROLLBACK;

-- Проверка:
SELECT * FROM products WHERE product_id = 2;
SELECT * FROM order_history WHERE product_id = 2;

--Задание 3:
BEGIN;

UPDATE products
SET quantity = quantity - 2
WHERE product_id = 1;

ROLLBACK;

-- Проверка:
SELECT * FROM products WHERE product_id = 1;

--Задание 4:
-- СЕССИЯ 1
BEGIN ISOLATION LEVEL READ COMMITTED;

UPDATE products
SET quantity = quantity - 10
WHERE product_id = 2;
-- СЕССИЯ 2
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT * FROM products WHERE product_id = 2; -- 50

-- Не коммитим
--СЕССИЯ 1
COMMIT;
--СЕССИЯ 2
SELECT * FROM products WHERE product_id = 2; -- 40

COMMIT;