<?php
$conn = new mysqli("localhost", "root", "", "pickleball_db");
$action = $_GET["action"] ?? "";

// READ
if ($action == "read") {
    $res = $conn->query("SELECT * FROM bookings ORDER BY date, time");
    echo json_encode($res->fetch_all(MYSQLI_ASSOC));
}

// CREATE & UPDATE
if ($action == "save") {
    $d = json_decode(file_get_contents("php://input"), true);
    $id = $d["id"];

    if ($id) {
        $sql = "UPDATE bookings SET court='{$d['court']}', hours={$d['hours']}, date='{$d['date']}', time='{$d['time']}', name='{$d['name']}', phone='{$d['phone']}' WHERE id=$id";
    } else {
        $sql = "INSERT INTO bookings (court, hours, date, time, name, phone) VALUES ('{$d['court']}', {$d['hours']}, '{$d['date']}', '{$d['time']}', '{$d['name']}', '{$d['phone']}')";
    }
    $conn->query($sql);
    echo json_encode(["ok" => true]);
}

// DELETE
if ($action == "delete") {
    $d = json_decode(file_get_contents("php://input"), true);
    $conn->query("DELETE FROM bookings WHERE id=" . (int)$d["id"]);
    echo json_encode(["ok" => true]);
}
?>