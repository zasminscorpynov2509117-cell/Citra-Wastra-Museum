
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

function response($success, $message, $redirect = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'redirect' => $redirect
    ]);

    exit;
}

// Pastikan menggunakan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(false, 'Metode tidak diizinkan.', null, 405);
}

// Ambil data login
$identity = trim($_POST['identity'] ?? '');
$password = $_POST['password'] ?? '';

if ($identity === '' || $password === '') {
    response(false, 'Email/username dan password wajib diisi.', null, 422);
}

// Cari akun berdasarkan email atau username
$sql = "SELECT id, first_name, last_name, username, password, role
        FROM users
        WHERE email = ? OR username = ?
        LIMIT 1";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param($stmt, "ss", $identity, $identity);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

mysqli_stmt_close($stmt);

// Periksa akun dan password
if (!$user || !password_verify($password, $user['password'])) {
    response(false, 'Email/username atau password salah.', null, 401);
}

// Buat session
session_regenerate_id(true);

$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['nama'] = trim($user['first_name'] . ' ' . $user['last_name']);
$_SESSION['role'] = $user['role'];

// Tentukan halaman berdasarkan role akun
if ($user['role'] === 'admin') {
    $redirect = '/citrawastra/pages/admin/dashboard.php';
} else {
    $redirect = '/citrawastra/index.html';
}

response(
    true,
    'Login berhasil! Selamat datang di Citra Wastra Museum.',
    $redirect
);

?>