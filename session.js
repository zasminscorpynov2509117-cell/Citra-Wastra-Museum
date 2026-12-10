
const BASE_URL = "/citrawastra/";

async function cekSessionPengguna() {
    const navAccount = document.getElementById("navAccount");

    if (!navAccount) return;

    try {
        const response = await fetch(
            BASE_URL + "backend/auth/session.php",
            {
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        // Belum login
        if (!response.ok || !data.logged_in) {
            navAccount.innerHTML = `
                <a href="${BASE_URL}pages/login.html"
                   class="login-link">
                    Masuk
                </a>
            `;
            return;
        }

        const user = data.user;

        // Login sebagai ADMIN
        if (user.role === "admin") {
            navAccount.innerHTML = `
                <span class="nav-user-name">
                    Halo, ${escapeHTML(user.nama)}
                </span>

                <a href="${BASE_URL}pages/admin/dashboard.php"
                   class="dashboard-link">
                    Dashboard
                </a>

                <a href="${BASE_URL}backend/auth/logout.php"
                   class="logout-link">
                    Logout
                </a>
            `;
        }

        // Login sebagai PENGUNJUNG
        else {
            navAccount.innerHTML = `
                <span class="nav-user-name">
                    Halo, ${escapeHTML(user.nama)}
                </span>

                <a href="${BASE_URL}backend/auth/logout.php"
                   class="logout-link">
                    Logout
                </a>
            `;
        }

    } catch (error) {
        console.error("Gagal memeriksa session:", error);
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

document.addEventListener("DOMContentLoaded", cekSessionPengguna);
