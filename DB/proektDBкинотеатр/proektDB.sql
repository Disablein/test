-- создание таблиц

CREATE TABLE Genres (
    genre_id SERIAL PRIMARY KEY,
    genre_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Movies (
    movie_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    duration INT NOT NULL CHECK (duration > 0),
    genre_id INT NOT NULL,
    FOREIGN KEY (genre_id) REFERENCES Genres(genre_id)
);

CREATE TABLE Halls (
    hall_id SERIAL PRIMARY KEY,
    hall_name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0)
);

CREATE TABLE Sessions (
    session_id SERIAL PRIMARY KEY,
    movie_id INT NOT NULL,
    hall_id INT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
    FOREIGN KEY (movie_id) REFERENCES Movies(movie_id),
    FOREIGN KEY (hall_id) REFERENCES Halls(hall_id)
);

CREATE TABLE Clients (
    client_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL
);

CREATE TABLE Tickets (
    ticket_id SERIAL PRIMARY KEY,
    session_id INT NOT NULL,
    client_id INT NOT NULL,
    seat_number INT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES Sessions(session_id),
    FOREIGN KEY (client_id) REFERENCES Clients(client_id),
    UNIQUE (session_id, seat_number)
);

CREATE TABLE Payments (
    payment_id SERIAL PRIMARY KEY,
    ticket_id INT NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) NOT NULL,
    payment_date TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY (ticket_id) REFERENCES Tickets(ticket_id)
);
-- заполнение данными

INSERT INTO Genres (genre_name) VALUES
('Фантастика'), ('Триллер'), ('Анимация'), ('Драма');

INSERT INTO Movies (title, duration, genre_id) VALUES
('Матрица', 136, 1),
('Начало', 148, 2),
('Интерстеллар', 169, 1),
('Шрек', 90, 3),
('Побег из Шоушенка', 142, 4);

INSERT INTO Halls (hall_name, capacity) VALUES
('Зал №1', 50), ('Зал №2', 30), ('VIP-зал', 10);

INSERT INTO Sessions (movie_id, hall_id, start_time, price) VALUES
(1, 1, '2026-12-20 18:00:00', 500.00),
(1, 2, '2026-12-20 21:00:00', 400.00),
(2, 1, '2026-12-21 19:30:00', 550.00),
(3, 3, '2026-12-21 22:00:00', 800.00),
(4, 2, '2026-12-22 14:00:00', 350.00);

INSERT INTO Clients (full_name, phone) VALUES
('Иван Петров', '+7-900-111-22-33'),
('Мария Смирнова', '+7-900-444-55-66'),
('Алексей Кузнецов', '+7-900-777-88-99');

INSERT INTO Tickets (session_id, client_id, seat_number) VALUES
(1, 1, 12), (1, 2, 13), (2, 3, 5),
(3, 1, 1), (4, 2, 2), (5, 3, 10);

INSERT INTO Payments (ticket_id, amount, payment_method) VALUES
(1, 500.00, 'Карта'),
(2, 500.00, 'Карта'),
(3, 400.00, 'Наличные'),
(4, 550.00, 'Карта'),
(5, 800.00, 'Онлайн'),
(6, 350.00, 'Карта');

SELECT m.title, g.genre_name, h.hall_name, s.start_time, s.price
FROM Sessions s
JOIN Movies m ON s.movie_id = m.movie_id
JOIN Genres g ON m.genre_id = g.genre_id
JOIN Halls h ON s.hall_id = h.hall_id;

SELECT m.title, SUM(p.amount) AS revenue
FROM Movies m
JOIN Sessions s ON m.movie_id = s.movie_id
JOIN Tickets t ON s.session_id = t.session_id
JOIN Payments p ON t.ticket_id = p.ticket_id
GROUP BY m.title
ORDER BY revenue DESC;

SELECT * FROM Movies;
SELECT * FROM Sessions;