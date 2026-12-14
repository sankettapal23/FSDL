-- 1. Filtering: destinations with price at least 7000 INR
SELECT id, name, category, price
FROM destinations
WHERE price >= 7000;

-- 2. Filtering: case-insensitive name search
SELECT id, name, category, price
FROM destinations
WHERE name ILIKE '%k%';

-- 3. Sorting: highest price first, then name ascending
SELECT id, name, category, price
FROM destinations
ORDER BY price DESC, name ASC;

-- 4. Aggregate operations across all destinations
SELECT COUNT(*) AS total_destinations,
       ROUND(AVG(price), 2) AS average_price,
       MIN(price) AS minimum_price,
       MAX(price) AS maximum_price,
       SUM(price) AS total_price
FROM destinations;

-- 5. Aggregate by category (GROUP BY)
SELECT category,
       COUNT(*) AS destinations_in_category,
       ROUND(AVG(price), 2) AS average_price
FROM destinations
GROUP BY category
ORDER BY category;
