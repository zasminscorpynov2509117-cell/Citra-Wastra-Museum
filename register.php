
<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

function response($success, $message, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message
    ]);

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(false, 'Metode tidak diizinkan.', 405);
}

// Ambil data formulir
$first_name = trim($_POST['first_name'] ?? '');
$last_name = trim($_POST['last_name'] ?? '');
$birth_date = $_POST['birth_date'] ?? '';
$gender = $_POST['gender'] ?? '';
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$username = trim($_POST['username'] ?? '');
$password = $_POST['password'] ?? '';
$password_confirm = $_POST['password_confirm'] ?? '';
$interests = $_POST['interests'] ?? [];
$visitor_type = $_POST['visitor_type'] ?? '';
$terms = $_POST['terms'] ?? '';

// Validasi data
if (
    !$first_name || !$birth_date || !$email ||
    !$username || !$password || !$visitor_type
) {
    response(false, 'Lengkapi seluruh data wajib.', 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, 'Format email tidak valid.', 422);
}

if (strlen($password) < 8 || strlen($password) > 72) {
    response(false, 'Password harus 8 sampai 72 karakter.', 422);
}

if ($password !== $password_confirm) {
    response(false, 'Konfirmasi password tidak cocok.', 422);
}

if (!preg_match('/^[A-Za-z0-9_]{4,30}$/', $username)) {
    response(false, 'Format username tidak valid.', 422);
}

if (!is_array($interests) || count($interests) === 0) {
    response(false, 'Pilih minimal satu minat koleksi.', 422);
}

if ($terms !== '1') {
    response(false, 'Persetujuan penggunaan data wajib dicentang.', 422);
}

// Simpan minat koleksi dalam format JSON
$interests_json = json_encode(
    $interests,
    JSON_UNESCAPED_UNICODE
);

// Amankan password
$hashed_password = password_hash(
    $password,
    PASSWORD_DEFAULT
);

// Periksa email dan username
$check = mysqli_prepare(
    $conn,
    "SELECT id FROM users WHERE email = ? OR username = ?"
);

mysqli_stmt_bind_param($check, "ss", $email, $username);
mysqli_stmt_execute($check);

$result = mysqli_stmt_get_result($check);

if (mysqli_num_rows($result) > 0) {
    response(false, 'Email atau username sudah digunakan.', 409);
}

mysqli_stmt_close($check);

// Simpan akun
$sql = "INSERT INTO users
(
    first_name,
    last_name,
    birth_date,
    gender,
    email,
    phone,
    username,
    password,
    interests,
    visitor_type
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "ssssssssss",
    $first_name,
    $last_name,
    $birth_date,
    $gender,
    $email,
    $phone,
    $username,
    $hashed_password,
    $interests_json,
    $visitor_type
);

if (mysqli_stmt_execute($stmt)) {
    response(true, 'Akun berhasil dibuat. Silakan login.');
}

response(false, 'Pendaftaran gagal. Silakan coba kembali.', 500);
?>
