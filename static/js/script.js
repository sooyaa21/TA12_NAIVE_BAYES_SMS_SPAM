
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. BACKGROUND PARTICLES
    // ==========================================

    const particles = document.getElementById("particles");

    if (particles) {
        for (let i = 0; i < 35; i++) {
            const particle = document.createElement("span");
            particle.className = "particle";
            particle.style.left = Math.random() * 100 + "%";
            particle.style.animationDuration = (8 + Math.random() * 15) + "s";
            particle.style.animationDelay = (-Math.random() * 20) + "s";
            particle.style.opacity = Math.random() * 0.7;
            particles.appendChild(particle);
        }
    }


    // ==========================================
    // 2. CURRENT DATE
    // ==========================================

    const currentDate = document.getElementById("currentDate");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString("id-ID", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).toUpperCase();
    }


    // ==========================================
    // 3. ANIMATED STATISTICS
    // ==========================================

    const counters = document.querySelectorAll(".counter");

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const element = entry.target;
            const target = Number(element.dataset.target);
            const decimal = element.dataset.decimal === "true";
            const duration = 1500;
            const start = performance.now();

            function animateCounter(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const value = target * eased;

                element.textContent = decimal
                    ? value.toFixed(2) + "%"
                    : Math.floor(value).toLocaleString("id-ID");

                if (progress < 1) {
                    requestAnimationFrame(animateCounter);
                }
            }

            requestAnimationFrame(animateCounter);
            observer.unobserve(element);
        });
    }, { threshold: 0.3 });

    counters.forEach(counter => counterObserver.observe(counter));


    // ==========================================
    // 4. ELEMENT REFERENCES
    // ==========================================

    const smsMessage = document.getElementById("smsMessage");
    const charCount = document.getElementById("charCount");
    const clearBtn = document.getElementById("clearBtn");
    const scanBtn = document.getElementById("scanBtn");
    const scanButtonText = document.getElementById("scanButtonText");

    const resultPlaceholder = document.getElementById("resultPlaceholder");
    const scanningState = document.getElementById("scanningState");
    const resultContent = document.getElementById("resultContent");

    const scanProgressBar = document.getElementById("scanProgressBar");
    const scanPercentage = document.getElementById("scanPercentage");
    const scanStatus = document.getElementById("scanStatus");

    const toast = document.getElementById("toast");

    let isScanning = false;
    let toastTimeout;


    // ==========================================
    // 5. TOAST NOTIFICATION
    // ==========================================

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimeout);

        toastTimeout = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }


    // ==========================================
    // 6. CHARACTER COUNTER
    // ==========================================

    smsMessage.addEventListener("input", () => {
        charCount.textContent =
            smsMessage.value.length + " / 2000 characters";
    });


    // ==========================================
    // 7. CLEAR MESSAGE
    // ==========================================

    clearBtn.addEventListener("click", () => {
        smsMessage.value = "";
        charCount.textContent = "0 / 2000 characters";
        smsMessage.focus();

        showToast("Pesan berhasil dibersihkan.");
    });


    // ==========================================
    // 8. SAMPLE SMS
    // ==========================================

    document.querySelectorAll(".sample-btn").forEach(button => {
        button.addEventListener("click", () => {
            smsMessage.value = button.dataset.sample;
            charCount.textContent =
                smsMessage.value.length + " / 2000 characters";

            smsMessage.focus();

            showToast("Contoh pesan berhasil dimasukkan.");
        });
    });


    // ==========================================
    // 9. SCANNING ANIMATION
    // ==========================================

    function startScanning() {
        resultPlaceholder.classList.add("hidden");
        resultContent.classList.add("hidden");
        scanningState.classList.remove("hidden");

        scanProgressBar.style.width = "0%";
        scanPercentage.textContent = "0%";

        const stages = [
            { progress: 15, text: "Initializing AI engine..." },
            { progress: 35, text: "Processing message content..." },
            { progress: 55, text: "Extracting word frequencies..." },
            { progress: 75, text: "Analyzing probability patterns..." },
            { progress: 90, text: "Evaluating classification..." }
        ];

        let index = 0;

        const interval = setInterval(() => {
            if (index >= stages.length) {
                clearInterval(interval);
                return;
            }

            const stage = stages[index];

            scanProgressBar.style.width = stage.progress + "%";
            scanPercentage.textContent = stage.progress + "%";
            scanStatus.textContent = stage.text;

            index++;
        }, 350);

        return interval;
    }


    function finishScanning(interval) {
        clearInterval(interval);
        scanProgressBar.style.width = "100%";
        scanPercentage.textContent = "100%";
        scanStatus.textContent = "Analysis completed successfully.";
    }


    // ==========================================
    // 10. DISPLAY RESULT
    // ==========================================

    function displayResult(data) {

        const prediction = String(data.prediction).toLowerCase();

        const hamProbability = Number(data.ham_probability);
        const spamProbability = Number(data.spam_probability);

        const isSpam = prediction === "spam";

        resultContent.classList.remove("is-spam");

        if (isSpam) {
            resultContent.classList.add("is-spam");
        }

        document.getElementById("resultSymbol").textContent =
            isSpam ? "!" : "✓";

        document.getElementById("resultCategory").textContent =
            isSpam ? "SPAM DETECTED" : "HAM DETECTED";

        document.getElementById("resultTitle").textContent =
            isSpam ? "Potential Spam Message" : "Message is Safe";

        document.getElementById("resultDescription").textContent =
            isSpam
                ? "Pesan ini memiliki pola yang terindikasi sebagai spam. Berhati-hatilah terhadap isi pesan."
                : "Pesan ini diklasifikasikan sebagai pesan biasa berdasarkan pola yang dipelajari model.";

        document.getElementById("confidenceValue").textContent =
            (Math.max(hamProbability, spamProbability) * 100).toFixed(2) + "%";

        document.getElementById("hamValue").textContent =
            (hamProbability * 100).toFixed(4) + "%";

        document.getElementById("spamValue").textContent =
            (spamProbability * 100).toFixed(4) + "%";

        document.getElementById("resultMessage").textContent =
            isSpam
                ? "Peringatan: Jangan sembarangan membuka tautan atau memberikan informasi pribadi dari pesan ini."
                : "Pesan tidak terdeteksi sebagai spam oleh model. Tetap periksa isi pesan sebelum mempercayainya.";

        resultPlaceholder.classList.add("hidden");
        scanningState.classList.add("hidden");
        resultContent.classList.remove("hidden");

        setTimeout(() => {
            document.getElementById("confidenceBar").style.width =
                (Math.max(hamProbability, spamProbability) * 100) + "%";

            document.getElementById("hamBar").style.width =
                (hamProbability * 100) + "%";

            document.getElementById("spamBar").style.width =
                (spamProbability * 100) + "%";
        }, 150);

        resultContent.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }


    // ==========================================
    // 11. SCAN SMS USING FLASK API
    // ==========================================

    scanBtn.addEventListener("click", async () => {

        const message = smsMessage.value.trim();

        if (!message) {
            showToast("Masukkan pesan SMS terlebih dahulu.");
            smsMessage.focus();
            return;
        }

        if (isScanning) return;

        isScanning = true;
        scanBtn.disabled = true;
        scanButtonText.textContent = "ANALYZING...";

        const interval = startScanning();

        try {
            const response = await fetch("/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Gagal memproses pesan.");
            }

            if (
                !["ham", "spam"].includes(String(data.prediction).toLowerCase()) ||
                !Number.isFinite(Number(data.ham_probability)) ||
                !Number.isFinite(Number(data.spam_probability))
            ) {
                throw new Error("Format hasil prediksi dari server tidak valid.");
            }

            finishScanning(interval);

            await new Promise(resolve => setTimeout(resolve, 450));

            displayResult(data);

        } catch (error) {
            clearInterval(interval);

            scanningState.classList.add("hidden");
            resultPlaceholder.classList.remove("hidden");

            showToast(error.message || "Terjadi kesalahan saat analisis.");

        } finally {
            isScanning = false;
            scanBtn.disabled = false;
            scanButtonText.textContent = "ANALYZE MESSAGE";
        }
    });


    // ==========================================
    // 12. RESET SCANNER
    // ==========================================

    document.getElementById("resetBtn").addEventListener("click", () => {

        resultContent.classList.add("hidden");
        scanningState.classList.add("hidden");
        resultPlaceholder.classList.remove("hidden");

        document.getElementById("confidenceBar").style.width = "0%";
        document.getElementById("hamBar").style.width = "0%";
        document.getElementById("spamBar").style.width = "0%";

        smsMessage.value = "";
        charCount.textContent = "0 / 2000 characters";

        smsMessage.focus();
    });


    // ==========================================
    // 13. DATASET DISTRIBUTION CHART
    // ==========================================

    const chartCanvas = document.getElementById("distributionChart");

    if (chartCanvas && typeof Chart !== "undefined") {

        new Chart(chartCanvas, {
            type: "doughnut",

            data: {
                labels: ["Ham", "Spam"],

                datasets: [{
                    data: [4516, 653],
                    backgroundColor: [
                        "#35e6a1",
                        "#ff557c"
                    ],
                    borderColor: "#12172b",
                    borderWidth: 5,
                    hoverOffset: 12,
                    borderRadius: 5
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "75%",

                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 1500
                },

                plugins: {
                    legend: {
                        display: false
                    },

                    tooltip: {
                        backgroundColor: "#171d35",
                        titleColor: "#ffffff",
                        bodyColor: "#b8c0d8",
                        padding: 12,
                        borderColor: "rgba(150,150,255,.2)",
                        borderWidth: 1,

                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                const total = 5169;
                                const percentage = (value / total * 100).toFixed(2);

                                return ` ${value} SMS (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }


    // ==========================================
    // 14. NAVIGATION ACTIVE STATE
    // ==========================================

    document.querySelectorAll(".nav-item").forEach(link => {
        link.addEventListener("click", () => {
            document.querySelectorAll(".nav-item").forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

});
