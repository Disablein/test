задание 1:
CREATE TABLE Publishers (
    publisher_name VARCHAR(255) PRIMARY KEY,
    publisher_address VARCHAR(255),
    publisher_phone VARCHAR(50)
);

CREATE TABLE Books (
    book_id INT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    publisher_name VARCHAR(255) NOT NULL,
    FOREIGN KEY (publisher_name) REFERENCES Publishers(publisher_name)
);
задание 2:
CREATE TABLE Cars (
    car_model VARCHAR(255) PRIMARY KEY,
    manufacturer VARCHAR(255) NOT NULL
);

CREATE TABLE RaceResults (
    race_id INT NOT NULL,
    car_model VARCHAR(255) NOT NULL,
    result_place INT,
    PRIMARY KEY (race_id, car_model),
    FOREIGN KEY (car_model) REFERENCES Cars(car_model)
);
задание 3:
CREATE TABLE EventTypes (
    event_type VARCHAR(255) PRIMARY KEY,
    room_name VARCHAR(255) NOT NULL
);

CREATE TABLE Events (
    event_name VARCHAR(255) PRIMARY KEY,
    event_type VARCHAR(255) NOT NULL,
    FOREIGN KEY (event_type) REFERENCES EventTypes(event_type)
);

CREATE TABLE RoomBookings (
    booking_time DATETIME NOT NULL,
    room_name VARCHAR(255) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    PRIMARY KEY (booking_time, room_name),
    UNIQUE (booking_time, event_name),
    FOREIGN KEY (room_name) REFERENCES EventTypes(room_name),
    FOREIGN KEY (event_name) REFERENCES Events(event_name)
);