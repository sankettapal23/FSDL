-- Initial seed records matching Travel_Mate Practical 2
INSERT INTO destinations (name, category, description, price) VALUES
('Goa',     'beach',    'Coastal charm and laid-back days',      8000),
('Manali',  'mountain', 'Pine forests and Himalayan views',      5000),
('Kashmir', 'mountain', 'Still lakes and unforgettable valleys', 12000),
('Jaipur',  'culture',  'Colourful streets and royal history',   6000),
('Kerala',  'beach',    'Backwaters, greenery and spice trails', 9000),
('Agra',    'culture',  'Timeless architecture and stories',     4000);

-- Verify inserted rows
SELECT id, name, category, description, price, created_at
FROM destinations
ORDER BY id;
