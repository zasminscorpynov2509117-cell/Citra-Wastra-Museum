
document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const loginView = $("#cw-login-view");
    const signupView = $("#cw-signup-view");
    const tabs = $$("[data-auth-tab]");
    const message = $("#cw-auth-message");

    const loginForm = $("#cw-login-form");
    const signupForm = $("#cw-signup-form");

    const signupSteps = $$("[data-signup-step]");
    const signupBack = $("#cw-signup-back");
    const signupNext = $("#cw-signup-next");
    const signupSubmit = $("#cw-signup-submit");
    const signupActions = $("#cw-signup-actions");
    const signupProgressFill = $("#cw-signup-progress-fill");
    const signupProgressText = $("#cw-signup-progress-text");
    const signupStageLabel = $("#cw-signup-stage-label");
    const signupProgressTrack = $("#cw-signup-progress-track");
    const signupSummary = $("#cw-signup-summary");
    const signupSuccess = $("#cw-signup-success");

    const password = $("#signup_password");
    const passwordConfirm = $("#signup_password_confirm");

    const totalSteps = 4;
    let currentStep = 1;
    let isSubmitting = false;

    // URL backend: backend berada sejajar dengan folder frontend.
    const endpoints = {
        login: "../backend/auth/login.php",
        register: "../backend/auth/register.php"
    };

    // Batas tanggal lahir sampai hari ini.
    const birthDate = $("#signup_birth_date");
    const now = new Date();

    birthDate.max = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    function clearMessage() {
        message.textContent = "";
        message.hidden = true;
        message.classList.remove("is-success");
    }

    function showMessage(text, type = "error") {
        message.textContent = text;
        message.hidden = false;
        message.classList.toggle("is-success", type === "success");
    }

    function setFieldError(field, text) {
        field.setAttribute("aria-invalid", "true");

        const error = $(`[data-error-for="${field.id}"]`);
        if (error) error.textContent = text;
    }

    function clearFieldError(field) {
        field.removeAttribute("aria-invalid");

        const error = $(`[data-error-for="${field.id}"]`);
        if (error) error.textContent = "";
    }

    function validateField(field) {
        clearFieldError(field);

        const value = field.value.trim();

        if (field.required && !value) {
            setFieldError(field, "Bagian ini wajib diisi.");
            return false;
        }

        if (!value) return true;

        if (
            field.id === "signup_birth_date" &&
            value > birthDate.max
        ) {
            setFieldError(
                field,
                "Tanggal lahir tidak boleh melebihi hari ini."
            );
            return false;
        }

        if (
            field.id === "signup_password_confirm" &&
            password.value !== passwordConfirm.value
        ) {
            setFieldError(
                field,
                "Konfirmasi kata sandi belum cocok."
            );
            return false;
        }

        if (!field.checkValidity()) {
            if (field.validity.typeMismatch) {
                setFieldError(field, "Masukkan format yang valid.");
            } else if (field.validity.tooShort) {
                setFieldError(
                    field,
                    `Minimal ${field.minLength} karakter.`
                );
            } else if (field.validity.patternMismatch) {
                setFieldError(
                    field,
                    "Gunakan hanya huruf, angka, dan garis bawah."
                );
            } else {
                setFieldError(field, "Periksa kembali isian ini.");
            }

            return false;
        }

        field.setAttribute("aria-invalid", "false");
        return true;
    }

    function validateLogin() {
        let valid = true;
        let firstInvalid = null;

        clearMessage();

        $$("#cw-login-form input").forEach(field => {
            if (!validateField(field)) {
                valid = false;
                firstInvalid ||= field;
            }
        });

        if (!valid && firstInvalid) firstInvalid.focus();

        return valid;
    }

    function validateSignupStep(stepNumber) {
        const step = $(
            `[data-signup-step="${stepNumber}"]`,
            signupForm
        );

        if (!step) return true;

        let valid = true;
        let firstInvalid = null;

        clearMessage();

        $$("input, select, textarea", step).forEach(field => {
            if (field.name === "interests[]") return;
            if (field.type === "checkbox" && field.name === "terms") {
                return;
            }

            if (!validateField(field)) {
                valid = false;
                firstInvalid ||= field;
            }
        });

        if (stepNumber === 2) {
            if (password.value !== passwordConfirm.value) {
                setFieldError(
                    passwordConfirm,
                    "Konfirmasi kata sandi belum cocok."
                );
                valid = false;
                firstInvalid ||= passwordConfirm;
            }
        }

        if (stepNumber === 3) {
            const checkedInterests = $$(
                'input[name="interests[]"]:checked',
                signupForm
            );

            const interestError = $("#cw-interest-error");

            if (checkedInterests.length === 0) {
                interestError.textContent =
                    "Pilih minimal satu minat koleksi.";
                valid = false;
                firstInvalid ||= $('input[name="interests[]"]', step);
            } else {
                interestError.textContent = "";
            }

            const terms = $("#signup_terms");
            const termsError = $("#cw-terms-error");

            if (!terms.checked) {
                termsError.textContent =
                    "Persetujuan wajib diberikan untuk melanjutkan.";
                terms.setAttribute("aria-invalid", "true");
                valid = false;
                firstInvalid ||= terms;
            } else {
                termsError.textContent = "";
                terms.removeAttribute("aria-invalid");
            }
        }

        if (!valid && firstInvalid) {
            firstInvalid.focus();
        }

        return valid;
    }

    function switchTab(tabName) {
        const isLogin = tabName === "login";

        loginView.hidden = !isLogin;
        signupView.hidden = isLogin;

        tabs.forEach(tab => {
            const active = tab.dataset.authTab === tabName;

            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
        });

        clearMessage();

        if (!isLogin) {
            showSignupStep(currentStep);
        }
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            switchTab(tab.dataset.authTab);
        });
    });

    $$("[data-open-signup]").forEach(button => {
        button.addEventListener("click", () => {
            switchTab("signup");
        });
    });

    // Ringkasan dibuat memakai textContent agar input tidak diperlakukan
    // sebagai HTML.
    function addSummaryGroup(title, entries, editStep) {
        const group = document.createElement("section");
        group.className = "cw-auth-summary-group";

        const heading = document.createElement("div");
        heading.className = "cw-auth-summary-heading";

        const h3 = document.createElement("h3");
        h3.textContent = title;

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "cw-auth-summary-edit";
        editButton.textContent = "Ubah";

        editButton.addEventListener("click", () => {
            showSignupStep(editStep);
        });

        heading.append(h3, editButton);

        const list = document.createElement("dl");
        list.className = "cw-auth-summary-list";

        entries.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "cw-auth-summary-item";

            const dt = document.createElement("dt");
            dt.textContent = label;

            const dd = document.createElement("dd");
            dd.textContent = value || "Tidak diisi";

            item.append(dt, dd);
            list.append(item);
        });

        group.append(heading, list);
        signupSummary.append(group);
    }

    function buildSummary() {
        signupSummary.replaceChildren();

        const value = id => $(`#${id}`).value.trim();

        const fullName = [
            value("signup_first_name"),
            value("signup_last_name")
        ].filter(Boolean).join(" ");

        const interests = $$(
            'input[name="interests[]"]:checked',
            signupForm
        ).map(input => input.value);

        addSummaryGroup("Data pribadi", [
            ["Nama lengkap", fullName],
            ["Tanggal lahir", value("signup_birth_date")],
            ["Jenis kelamin", value("signup_gender") || "Tidak disebutkan"],
            ["Email", value("signup_email")],
            ["Nomor telepon", value("signup_phone") || "Tidak diisi"]
        ], 1);

        addSummaryGroup("Detail akun", [
            ["Username", value("signup_username")],
            ["Kata sandi", "•••••••• (disembunyikan)"]
        ], 2);

        addSummaryGroup("Preferensi", [
            ["Minat koleksi", interests.join(", ")],
            ["Tujuan kunjungan", value("signup_visitor_type")],
            ["Persetujuan", "Disetujui"]
        ], 3);
    }

    function showSignupStep(stepNumber) {
        currentStep = stepNumber;

        signupSteps.forEach(step => {
            step.hidden =
                Number(step.dataset.signupStep) !== stepNumber;
        });

        const percentage = Math.round(
            (stepNumber / totalSteps) * 100
        );

        signupStageLabel.textContent =
            `TAHAP ${String(stepNumber).padStart(2, "0")} DARI 04`;

        signupProgressText.textContent = `${percentage}% selesai`;
        signupProgressFill.style.width = `${percentage}%`;

        signupProgressTrack.setAttribute(
            "aria-valuenow",
            String(stepNumber)
        );

        signupBack.hidden = stepNumber === 1;
        signupNext.hidden = stepNumber === 4;
        signupSubmit.hidden = stepNumber !== 4;
        signupActions.hidden = false;
        signupSuccess.hidden = true;

        clearMessage();

        const heading = $(
            `[data-signup-step="${stepNumber}"] .cw-auth-heading h2`
        );

        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }
    }

    signupNext.addEventListener("click", () => {
        if (!validateSignupStep(currentStep)) return;

        if (currentStep === 3) {
            buildSummary();
        }

        if (currentStep < totalSteps) {
            showSignupStep(currentStep + 1);
        }
    });

    signupBack.addEventListener("click", () => {
        if (currentStep > 1) {
            showSignupStep(currentStep - 1);
        }
    });

    // Validasi langsung saat input diperbaiki.
    signupForm.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", () => {
            if (field.name === "interests[]") {
                const anyChecked = $$(
                    'input[name="interests[]"]:checked',
                    signupForm
                ).length > 0;

                if (anyChecked) $("#cw-interest-error").textContent = "";
                return;
            }

            if (field.id === "signup_terms") {
                if (field.checked) {
                    $("#cw-terms-error").textContent = "";
                    field.removeAttribute("aria-invalid");
                }
                return;
            }

            if (
                field.id === "signup_password" ||
                field.id === "signup_password_confirm"
            ) {
                if (passwordConfirm.value) {
                    validateField(passwordConfirm);
                }
            }

            const parentStep = field.closest("[data-signup-step]");

            if (
                parentStep &&
                Number(parentStep.dataset.signupStep) === currentStep
            ) {
                validateField(field);
            }
        });

        field.addEventListener("change", () => {
            if (field.type !== "checkbox") validateField(field);
        });
    });

    // Tombol lihat/sembunyikan kata sandi.
    $$("[data-toggle-password]").forEach(button => {
        button.addEventListener("click", () => {
            const input = $(`#${button.dataset.togglePassword}`);
            const show = input.type === "password";

            input.type = show ? "text" : "password";
            button.textContent = show ? "Sembunyikan" : "Lihat";
            button.setAttribute("aria-label",
                show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            );
        });
    });

    // Login: membutuhkan backend PHP yang mengembalikan JSON.
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (isSubmitting || !validateLogin()) return;

        isSubmitting = true;

        const button = $("#cw-login-submit");
        button.disabled = true;
        button.textContent = "Memeriksa akun...";

        try {
            const response = await fetch(endpoints.login, {
                method: "POST",
                body: new FormData(loginForm),
                headers: { "Accept": "application/json" },
                credentials: "same-origin"
            });

            const result = await response.json();

            if (!response.ok || result.success !== true) {
                throw new Error(
                    result.message || "Email/username atau kata sandi tidak sesuai."
                );
            }

            showMessage(result.message || "Login berhasil.", "success");

            // Redirect ditentukan backend berdasarkan role akun.
            if (result.redirect) {
                window.location.assign(result.redirect);
            }
        } catch (error) {
            showMessage(
                error.message ||
                "Tidak dapat menghubungi server. Pastikan Apache aktif dan backend tersedia."
            );
        } finally {
            isSubmitting = false;
            button.disabled = false;
            button.innerHTML =
                'Masuk ke Akun <span aria-hidden="true">→</span>';
        }
    });

    // Sign Up: empat tahap input, tahap kelima adalah sukses.
    signupForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (isSubmitting || currentStep !== 4) return;

        // Pastikan seluruh tahap valid sebelum dikirim ke server.
        for (let stepNumber = 1; stepNumber <= 3; stepNumber++) {
            if (!validateSignupStep(stepNumber)) {
                showSignupStep(stepNumber);
                validateSignupStep(stepNumber);
                return;
            }
        }

        showSignupStep(4);
        buildSummary();

        isSubmitting = true;
        signupSubmit.disabled = true;
        signupSubmit.textContent = "Membuat akun...";

        try {
            const response = await fetch(endpoints.register, {
                method: "POST",
                body: new FormData(signupForm),
                headers: { "Accept": "application/json" },
                credentials: "same-origin"
            });

            const result = await response.json();

            if (!response.ok || result.success !== true) {
                throw new Error(
                    result.message || "Pendaftaran belum berhasil."
                );
            }

            $("#cw-signup-success-username").textContent =
                $("#signup_username").value.trim();

            $("#cw-signup-success-message").textContent =
                result.message ||
                "Akun berhasil dibuat. Kamu bisa masuk menggunakan akunmu.";

            signupActions.hidden = true;
            signupSteps.forEach(step => {
                step.hidden = true;
            });

            signupProgressFill.style.width = "100%";
            signupProgressText.textContent = "Selesai";
            signupStageLabel.textContent = "PENDAFTARAN SELESAI";
            signupProgressTrack.setAttribute("aria-valuenow", "4");

            signupSuccess.hidden = false;
            signupSuccess.querySelector("h2").focus?.();
        } catch (error) {
            showMessage(
                error.message ||
                "Tidak dapat menghubungi server. Periksa XAMPP lalu coba lagi."
            );
        } finally {
            isSubmitting = false;
            signupSubmit.disabled = false;
            signupSubmit.innerHTML =
                'Buat Akun <span aria-hidden="true">→</span>';
        }
    });

    // Setelah pendaftaran berhasil, buka tab login.
    $("#cw-success-login").addEventListener("click", () => {
        loginForm.reset();
        switchTab("login");
        $("#login_identity").value =
            $("#signup_username").value.trim();
        $("#login_password").focus();
    });

    // Tab bisa dipakai dengan tombol panah kiri/kanan.
    $("#cw-tab-login").addEventListener("keydown", event => {
        if (event.key === "ArrowRight") {
            event.preventDefault();
            $("#cw-tab-signup").focus();
            switchTab("signup");
        }
    });

    $("#cw-tab-signup").addEventListener("keydown", event => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            $("#cw-tab-login").focus();
            switchTab("login");
        }
    });

    // Tampilan awal.
    showSignupStep(1);
    switchTab("login");
});

// Mengecek session pengguna
async function cekSession() {
    try {
        const response = await fetch('/citrawastra/backend/auth/session.php', {
            credentials: 'same-origin'
        });

        const data = await response.json();

        if (data.logged_in) {
            console.log('Pengguna sedang login:', data.user);
        } else {
            console.log('Pengguna belum login.');
        }

    } catch (error) {
        console.error('Gagal mengecek session:', error);
    }
}