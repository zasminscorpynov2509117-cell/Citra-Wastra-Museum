
<?php
session_start();

// =====================================================
// 1. PEMERIKSAAN LOGIN
// =====================================================

if (!isset($_SESSION['user_id'])) {
    header("Location: ../login.html");
    exit;
}


// =====================================================
// 2. PEMERIKSAAN ROLE ADMIN
// =====================================================

if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
    header("Location: ../../index.html");
    exit;
}


// =====================================================
// 3. IDENTITAS ADMIN
// =====================================================

$namaAdmin = htmlspecialchars(
    $_SESSION['nama'],
    ENT_QUOTES,
    'UTF-8'
);

$usernameAdmin = htmlspecialchars(
    $_SESSION['username'],
    ENT_QUOTES,
    'UTF-8'
);


// =====================================================
// 4. KONEKSI DATABASE
// =====================================================

require_once __DIR__ . '/../../backend/config/database.php';


// =====================================================
// 5. TOTAL KOLEKSI BATIK
// =====================================================

$queryKoleksi = mysqli_query(
    $conn,
    "SELECT COUNT(*) AS total FROM koleksi_batik"
);

$totalKoleksi = mysqli_fetch_assoc($queryKoleksi)['total'];


// =====================================================
// 6. TOTAL PENGUNJUNG
// =====================================================

$queryPengunjung = mysqli_query(
    $conn,
    "SELECT COUNT(*) AS total
     FROM users
     WHERE role = 'visitor'"
);

$totalPengunjung = mysqli_fetch_assoc($queryPengunjung)['total'];


// =====================================================
// 7. STATISTIK KATEGORI KOLEKSI
// =====================================================

$queryKategori = mysqli_query(
    $conn,
    "SELECT kategori_koleksi, COUNT(*) AS total
     FROM koleksi_batik
     GROUP BY kategori_koleksi
     ORDER BY total DESC"
);

$dataKategori = [];

while ($row = mysqli_fetch_assoc($queryKategori)) {
    $dataKategori[] = $row;
}


// =====================================================
// 8. STATISTIK ASAL DAERAH
// =====================================================

$queryDaerah = mysqli_query(
    $conn,
    "SELECT asal_daerah, COUNT(*) AS total
     FROM koleksi_batik
     GROUP BY asal_daerah
     ORDER BY total DESC"
);

$dataDaerah = [];

while ($row = mysqli_fetch_assoc($queryDaerah)) {
    $dataDaerah[] = $row;
}

?>


<!DOCTYPE html>
<html lang="id">

<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Dashboard Admin | Citra Wastra Museum</title>

    <link rel="stylesheet" href="../../public/css/admin.css">

</head>


<body>

<div class="admin-layout">


    <!-- =================================================
         SIDEBAR
    ================================================== -->

    <aside class="sidebar">

        <div class="sidebar-brand">

            <img
                src="../../public/images/logo/logo-citra-wastra.png"
                alt="Logo Citra Wastra"
            >

            <div>
                <h2>CITRA WASTRA</h2>
                <span>ADMINISTRATION</span>
            </div>

        </div>


        <nav class="sidebar-menu">

            <p class="menu-label">MENU UTAMA</p>

            <a href="dashboard.php" class="active">
                Dashboard
            </a>

            <a href="kelola-koleksi.php">
                Kelola Koleksi
            </a>

            <a href="data-pengunjung.php">
                Data Pengunjung
            </a>

            <a href="formulir-masuk.php">
                Formulir Pengunjung
            </a>


            <p class="menu-label">PENGATURAN</p>

            <a href="profil-admin.php">
                Profil Admin
            </a>

            <a href="../../index.html">
                Lihat Website
            </a>

            <a href="../../backend/auth/logout.php">
                Logout
            </a>

        </nav>


        <div class="sidebar-footer">
            © 2026 Citra Wastra Museum
        </div>

    </aside>



    <!-- =================================================
         MAIN CONTENT
    ================================================== -->

    <main class="main-content">


        <!-- TOPBAR -->

        <header class="topbar">

            <div>

                <span class="eyebrow">
                    ADMINISTRATION PANEL
                </span>

                <h1>Dashboard</h1>

            </div>


            <div class="admin-profile">

                <div class="profile-avatar">
                    <?= strtoupper(substr($usernameAdmin, 0, 1)); ?>
                </div>

                <div>

                    <strong><?= $namaAdmin; ?></strong>

                    <span>Administrator</span>

                </div>

            </div>

        </header>



        <!-- =================================================
             WELCOME SECTION
        ================================================== -->

        <section class="welcome-section">

            <div>

                <span>SELAMAT DATANG KEMBALI</span>

                <h2>
                    Halo, <?= $namaAdmin; ?>!
                </h2>

                <p>
                    Kelola koleksi dan informasi Citra Wastra Museum
                    melalui halaman administrasi ini.
                </p>

            </div>

        </section>



        <!-- =================================================
             STATISTIK UTAMA
        ================================================== -->

        <section class="statistics">

            <div class="stat-card">

                <span>Total Koleksi</span>

                <h2>
                    <?= number_format($totalKoleksi); ?>
                </h2>

                <p>Koleksi batik museum</p>

            </div>


            <div class="stat-card">

                <span>Total Pengunjung</span>

                <h2>
                    <?= number_format($totalPengunjung); ?>
                </h2>

                <p>Pengguna dengan role visitor</p>

            </div>


            <div class="stat-card">

                <span>Formulir Masuk</span>

                <h2>—</h2>

                <p>Menunggu integrasi tabel formulir</p>

            </div>

        </section>



        <!-- =================================================
             COLLECTION ANALYTICS
        ================================================== -->

        <section class="management-section">

            <div class="section-heading">

                <span>COLLECTION ANALYTICS</span>

                <h2>Statistik Koleksi Batik</h2>

                <p>
                    Distribusi koleksi berdasarkan kategori
                    dan asal daerah.
                </p>

            </div>


            <div class="analytics-grid">


                <!-- STATISTIK KATEGORI -->

                <div class="analytics-card">

                    <h3>Kategori Koleksi</h3>


                    <?php if (empty($dataKategori)): ?>

                        <p>Belum ada data kategori koleksi.</p>

                    <?php else: ?>

                        <?php foreach ($dataKategori as $kategori): ?>

                            <?php
                            $persentase = $totalKoleksi > 0
                                ? ($kategori['total'] / $totalKoleksi) * 100
                                : 0;
                            ?>

                            <div class="analytics-item">

                                <div class="analytics-info">

                                    <span>
                                        <?= htmlspecialchars(
                                            $kategori['kategori_koleksi'] ?? 'Tidak diketahui',
                                            ENT_QUOTES,
                                            'UTF-8'
                                        ); ?>
                                    </span>

                                    <strong>
                                        <?= number_format($kategori['total']); ?>
                                    </strong>

                                </div>


                                <div class="analytics-bar">

                                    <div
                                        class="analytics-progress"
                                        style="width: <?= $persentase; ?>%">
                                    </div>

                                </div>

                            </div>

                        <?php endforeach; ?>

                    <?php endif; ?>

                </div>



                <!-- STATISTIK ASAL DAERAH -->

                <div class="analytics-card">

                    <h3>Asal Daerah Koleksi</h3>


                    <?php if (empty($dataDaerah)): ?>

                        <p>Belum ada data asal daerah.</p>

                    <?php else: ?>

                        <?php foreach ($dataDaerah as $daerah): ?>

                            <?php
                            $persentase = $totalKoleksi > 0
                                ? ($daerah['total'] / $totalKoleksi) * 100
                                : 0;
                            ?>

                            <div class="analytics-item">

                                <div class="analytics-info">

                                    <span>
                                        <?= htmlspecialchars(
                                            $daerah['asal_daerah'] ?? 'Tidak diketahui',
                                            ENT_QUOTES,
                                            'UTF-8'
                                        ); ?>
                                    </span>

                                    <strong>
                                        <?= number_format($daerah['total']); ?>
                                    </strong>

                                </div>


                                <div class="analytics-bar">

                                    <div
                                        class="analytics-progress"
                                        style="width: <?= $persentase; ?>%">
                                    </div>

                                </div>

                            </div>

                        <?php endforeach; ?>

                    <?php endif; ?>

                </div>


            </div>

        </section>



        <!-- =================================================
             PENGELOLAAN MUSEUM
        ================================================== -->

        <section class="management-section">

            <div class="section-heading">

                <span>MANAGEMENT</span>

                <h2>Pengelolaan Museum</h2>

                <p>
                    Pilih fitur yang ingin kamu kelola.
                </p>

            </div>


            <div class="management-grid">


                <!-- KELOLA KOLEKSI -->

                <div class="management-card">

                    <h3>Kelola Koleksi</h3>

                    <p>
                        Tambahkan, ubah, dan hapus informasi
                        koleksi batik museum.
                    </p>

                    <a href="kelola-koleksi.php">
                        Buka Pengelolaan →
                    </a>

                </div>



                <!-- DATA PENGUNJUNG -->

                <div class="management-card">

                    <h3>Data Pengunjung</h3>

                    <p>
                        Lihat informasi akun pengunjung
                        yang telah terdaftar.
                    </p>

                    <a href="data-pengunjung.php">
                        Lihat Data →
                    </a>

                </div>



                <!-- FORMULIR PENGUNJUNG -->

                <div class="management-card">

                    <h3>Formulir Pengunjung</h3>

                    <p>
                        Periksa dan kelola data formulir
                        yang dikirimkan pengunjung.
                    </p>

                    <a href="formulir-masuk.php">
                        Lihat Formulir →
                    </a>

                </div>


            </div>

        </section>


    </main>

</div>

</body>
</html>
