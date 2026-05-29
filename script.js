// Sample Data
const SAMPLE_DATA = [
    { nama: "Andi", tes: 85, interview: 90, pengalaman: 3, sertifikat: true, python: true },
    { nama: "Budi", tes: 70, interview: 75, pengalaman: 1, sertifikat: true, python: false },
    { nama: "Citra", tes: 95, interview: 88, pengalaman: 4, sertifikat: true, python: true },
    { nama: "Dina", tes: 88, interview: 92, pengalaman: 5, sertifikat: true, python: true },
    { nama: "Eko", tes: 76, interview: 70, pengalaman: 2, sertifikat: false, python: false }
];

// Application State
let candidates = [...SAMPLE_DATA];

// DOM Elements
const candidateForm = document.getElementById('candidateForm');
const namaInput = document.getElementById('nama');
const tesInput = document.getElementById('tes');
const tesValue = document.getElementById('tesValue');
const interviewInput = document.getElementById('interview');
const interviewValue = document.getElementById('interviewValue');
const pengalamanInput = document.getElementById('pengalaman');
const sertifikatInput = document.getElementById('sertifikat');
const pythonInput = document.getElementById('python');
const deleteSelect = document.getElementById('deleteSelect');
const deleteBtn = document.getElementById('deleteBtn');
const leaderboardTable = document.getElementById('leaderboardTable').getElementsByTagName('tbody')[0];
const statsTable = document.getElementById('statsTable').getElementsByTagName('tbody')[0];
const toast = document.getElementById('toast');

// Range input listeners
tesInput.addEventListener('input', () => {
    tesValue.textContent = tesInput.value;
});

interviewInput.addEventListener('input', () => {
    interviewValue.textContent = interviewInput.value;
});

// Utility Functions
function computeScore(candidate) {
    return (candidate.tes * 0.4) + (candidate.interview * 0.4) + (candidate.pengalaman * 2);
}

function evaluate(candidate) {
    return (candidate.tes > 80 && candidate.interview > 75 && candidate.python && candidate.sertifikat) ? "LOLOS" : "TIDAK LOLOS";
}

function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Add Candidate
candidateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nama = namaInput.value.trim();
    
    if (!nama) {
        showToast('Nama tidak boleh kosong', 'error');
        return;
    }
    
    if (candidates.some(c => c.nama === nama)) {
        showToast('Nama sudah ada', 'warning');
        return;
    }
    
    const newCandidate = {
        nama: nama,
        tes: parseInt(tesInput.value),
        interview: parseInt(interviewInput.value),
        pengalaman: parseInt(pengalamanInput.value),
        sertifikat: sertifikatInput.checked,
        python: pythonInput.checked
    };
    
    candidates.push(newCandidate);
    showToast(`${nama} ditambahkan`, 'success');
    
    // Reset form
    candidateForm.reset();
    tesValue.textContent = '80';
    interviewValue.textContent = '80';
    
    // Update UI
    updateUI();
});

// Delete Candidate
deleteBtn.addEventListener('click', () => {
    const selectedName = deleteSelect.value;
    
    if (!selectedName) {
        showToast('Pilih kandidat terlebih dahulu', 'error');
        return;
    }
    
    candidates = candidates.filter(c => c.nama !== selectedName);
    showToast(`${selectedName} dihapus`, 'success');
    
    updateUI();
});

// Update Leaderboard Table
function updateLeaderboard() {
    const sortedCandidates = candidates
        .map(c => ({
            ...c,
            skor: computeScore(c),
            status: evaluate(c)
        }))
        .sort((a, b) => b.skor - a.skor);
    
    leaderboardTable.innerHTML = '';
    
    sortedCandidates.forEach((candidate, index) => {
        const row = leaderboardTable.insertRow();
        const statusClass = candidate.status === 'LOLOS' ? 'status-lolos' : 'status-tidaklolos';
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${candidate.nama}</td>
            <td>${candidate.tes}</td>
            <td>${candidate.interview}</td>
            <td>${candidate.pengalaman}</td>
            <td><strong>${candidate.skor.toFixed(2)}</strong></td>
            <td><span class="${statusClass}">${candidate.status}</span></td>
        `;
    });
}

// Update Delete Select
function updateDeleteSelect() {
    const currentValue = deleteSelect.value;
    deleteSelect.innerHTML = '<option value="">-- Pilih --</option>';
    
    candidates.forEach(c => {
        const option = document.createElement('option');
        option.value = c.nama;
        option.textContent = c.nama;
        deleteSelect.appendChild(option);
    });
    
    deleteSelect.value = currentValue;
}

// Update Summary Metrics
function updateMetrics() {
    const candidatesWithStatus = candidates.map(c => ({
        ...c,
        status: evaluate(c)
    }));
    
    const lolosCount = candidatesWithStatus.filter(c => c.status === 'LOLOS').length;
    const tidakLolosCount = candidatesWithStatus.filter(c => c.status === 'TIDAK LOLOS').length;
    
    document.getElementById('totalKandidat').textContent = candidates.length;
    document.getElementById('lolos').textContent = lolosCount;
    document.getElementById('tidakLolos').textContent = tidakLolosCount;
}

// Update Statistics Table
function updateStats() {
    const data = candidates.map(c => ({
        tes: c.tes,
        interview: c.interview,
        skor: computeScore(c)
    }));
    
    const stats = {
        'Tes': calculateStats(data.map(d => d.tes)),
        'Interview': calculateStats(data.map(d => d.interview)),
        'Skor': calculateStats(data.map(d => d.skor))
    };
    
    statsTable.innerHTML = '';
    
    Object.keys(stats).forEach(metric => {
        const row = statsTable.insertRow();
        const s = stats[metric];
        row.innerHTML = `
            <td><strong>${metric}</strong></td>
            <td>${s.mean.toFixed(2)}</td>
            <td>${s.std.toFixed(2)}</td>
            <td>${s.min.toFixed(2)}</td>
            <td>${s.max.toFixed(2)}</td>
        `;
    });
}

function calculateStats(arr) {
    if (arr.length === 0) return { mean: 0, std: 0, min: 0, max: 0 };
    
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
    const std = Math.sqrt(variance);
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    
    return { mean, std, min, max };
}

// Update Chart
function updateChart() {
    const ctx = document.getElementById('scoreChart');
    
    // Remove previous chart if exists
    if (window.chartInstance) {
        window.chartInstance.destroy();
    }
    
    const sortedCandidates = candidates
        .map(c => ({
            ...c,
            skor: computeScore(c)
        }))
        .sort((a, b) => b.skor - a.skor);
    
    const names = sortedCandidates.map(c => c.nama);
    const scores = sortedCandidates.map(c => c.skor);
    const colors = sortedCandidates.map(c => {
        const status = evaluate(c);
        return status === 'LOLOS' ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)';
    });
    
    // Check if Chart.js is loaded
    if (typeof Chart !== 'undefined') {
        window.chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: names,
                datasets: [{
                    label: 'Skor',
                    data: scores,
                    backgroundColor: colors,
                    borderColor: colors.map(c => c.replace('0.7', '1')),
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                indexAxis: 'x',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            color: 'rgba(107, 114, 128, 0.8)',
                            font: {
                                family: "'Inter', sans-serif",
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(229, 231, 235, 0.5)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'rgba(107, 114, 128, 0.8)',
                            font: {
                                family: "'Inter', sans-serif",
                                size: 12
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }
}

// Main Update Function
function updateUI() {
    updateLeaderboard();
    updateDeleteSelect();
    updateMetrics();
    updateStats();
    updateChart();
}

// Load Chart.js Library
function loadChartJS() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js';
    script.onload = () => {
        updateChart();
    };
    document.head.appendChild(script);
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    loadChartJS();
    updateUI();
    showToast('Data siap digunakan', 'success');
});

// Export data as JSON (for debugging)
window.exportData = () => {
    console.log(JSON.stringify(candidates, null, 2));
};
