
<?php

session_start();

header('Content-Type: application/json; charset=utf-8');

if (isset($_SESSION['user_id'])) {

    echo json_encode([
        'success' => true,
        'logged_in' => true,
        'user' => [
            'id' => $_SESSION['user_id'],
            'nama' => $_SESSION['nama'],
            'username' => $_SESSION['username'],
            'role' => $_SESSION['role']
        ]
    ]);

} else {

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'logged_in' => false,
        'message' => 'Pengguna belum login.'
    ]);

}

?>
