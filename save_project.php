<?php
require "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    exit("save_project.php ready");
}

$client_id   = 2; // demo client (login thama na)
$title       = trim($_POST["title"] ?? "");
$category    = $_POST["category"] ?? "";
$description = trim($_POST["description"] ?? "");
$budget      = (float) ($_POST["budget"] ?? 0);
$deadline    = $_POST["deadline"] ?? "";

if ($title === "" || $description === "" || $deadline === "" || $budget < 10) {
    http_response_code(400);
    exit("Invalid data");
}

$stmt = $conn->prepare(
    "INSERT INTO projects (client_id, category_id, title, description, budget, deadline)
     SELECT ?, category_id, ?, ?, ?, ? FROM categories WHERE category_name = ?"
);
$stmt->bind_param("issdss", $client_id, $title, $description, $budget, $deadline, $category);
$stmt->execute();

if ($stmt->affected_rows === 1) {
    echo "OK";
} else {
    http_response_code(400);
    echo "Category not found";
}