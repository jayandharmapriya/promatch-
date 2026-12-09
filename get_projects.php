<?php
require "db.php";
header("Content-Type: application/json");

$result = $conn->query(
    "SELECT p.title, c.category_name AS category, p.description, p.budget,
            COALESCE(GROUP_CONCAT(s.skill_name SEPARATOR ', '), c.category_name) AS skills
     FROM projects p
     JOIN categories c ON c.category_id = p.category_id
     LEFT JOIN project_skills ps ON ps.project_id = p.project_id
     LEFT JOIN skills s ON s.skill_id = ps.skill_id
     WHERE p.status = 'open'
     GROUP BY p.project_id
     ORDER BY p.project_id DESC"
);

echo json_encode($result->fetch_all(MYSQLI_ASSOC));