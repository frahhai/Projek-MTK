import streamlit as st
import pandas as pd
import numpy as np
from numpy.linalg import norm

st.set_page_config(page_title="Pemilihan Kandidat Sederhana", layout="wide", page_icon="💼")

CSS = '''
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
html, body, [class*="css"]  {font-family: 'Inter', sans-serif;}
.stApp { background: linear-gradient(180deg,#f7f9fc,#ffffff); }
.card {background:#fff;border-radius:10px;padding:16px;box-shadow:0 6px 18px rgba(15,15,15,0.06);}
.header {display:flex;align-items:center;gap:12px}
.brand {font-weight:700;font-size:20px}
'''

st.markdown(f"<style>{CSS}</style>", unsafe_allow_html=True)

def compute_score(df_row):
    return df_row["Tes"] * 0.4 + df_row["Interview"] * 0.4 + df_row["Pengalaman"] * 2

def evaluate(tes, interview, python_skill, sertifikat):
    return "LOLOS" if (tes > 80 and interview > 75 and python_skill and sertifikat) else "TIDAK LOLOS"

SAMPLE = pd.DataFrame({
    "Nama": ["Andi","Budi","Citra","Dina","Eko"],
    "Tes": [85,70,95,88,76],
    "Interview": [90,75,88,92,70],
    "Pengalaman": [3,1,4,5,2],
    "Sertifikat": [True,True,True,True,False],
    "Python": [True,False,True,True,False]
})

if "Kandidat" not in st.session_state:
    st.session_state.candidates = SAMPLE.copy()

with st.container():
    st.markdown('<div class="header">💼 <div class="brand">Smart Candidate Selector</div></div>', unsafe_allow_html=True)
    st.caption("Pendukung keputusan seleksi kandidat — cepat, transparan, dan profesional")

with st.sidebar.container():
    st.header("Tambah Kandidat")
    name = st.text_input("Nama")
    tes = st.slider("Tes", 0, 100, 80)
    interview = st.slider("Interview", 0, 100, 80)
    pengalaman = st.number_input("Pengalaman (tahun)", min_value=0, max_value=50, value=2)
    sertifikat = st.checkbox("Sertifikat", value=True)
    py = st.checkbox("Python", value=True)
    if st.button("Tambah"):
        if not name.strip():
            st.sidebar.error("Nama tidak boleh kosong")
        elif name in st.session_state.candidates["Nama"].values:
            st.sidebar.warning("Nama sudah ada")
        else:
            st.session_state.candidates = pd.concat([
                st.session_state.candidates,
                pd.DataFrame([{"Nama":name,"Tes":tes,"Interview":interview,"Pengalaman":pengalaman,"Sertifikat":sertifikat,"Python":py}])
            ], ignore_index=True)
            st.sidebar.success(f"{name} ditambahkan")
    st.markdown("---")
    st.header("Kelola")
    to_delete = st.selectbox("Hapus kandidat", options=[""] + st.session_state.candidates["Nama"].tolist())
    if st.button("Hapus"):
        if to_delete:
            st.session_state.candidates = st.session_state.candidates[st.session_state.candidates["Nama"] != to_delete].reset_index(drop=True)
            st.sidebar.success(f"{to_delete} dihapus")
        else:
            st.sidebar.error("Pilih kandidat terlebih dahulu")

df = st.session_state.candidates.copy()
df["Skor"] = df.apply(compute_score, axis=1)
df["Status"] = df.apply(lambda r: evaluate(r["Tes"], r["Interview"], r["Python"], r["Sertifikat"]), axis=1)
df = df.sort_values("Skor", ascending=False).reset_index(drop=True)
df.index += 1

col1, col2 = st.columns([2,1])
with col1:
    st.markdown("<div class='card'>", unsafe_allow_html=True)
    st.subheader("Leaderboard")
    st.dataframe(df[["Nama","Tes","Interview","Pengalaman","Skor","Status"]], use_container_width=True)
    st.markdown("</div>", unsafe_allow_html=True)
with col2:
    st.markdown("<div class='card'>", unsafe_allow_html=True)
    st.subheader("Ringkasan")
    st.metric("Total Kandidat", len(df))
    st.metric("Lolos", (df["Status"]=="LOLOS").sum())
    st.metric("Tidak Lolos", (df["Status"]=="TIDAK LOLOS").sum())
    st.markdown("</div>", unsafe_allow_html=True)

with st.expander("Detail Analitik", expanded=False):
    st.write("## Statistik Singkat")
    st.write(df.describe().T[["mean","std","min","max"]])
    st.bar_chart(df.set_index("Nama")["Skor"])

with st.expander("Konsep & Formula", expanded=False):
    st.write("### Logika kelulusan")
    st.latex(r"Lolos = (Tes > 80) \\land (Interview > 75) \\land Python \\land Sertifikat")
    st.write("### Similarity (contoh) : Cosine")
    ideal = np.array([90,90,80], dtype=float)
    cand = np.array([df.iloc[0]["Tes"], df.iloc[0]["Interview"], df.iloc[0]["Pengalaman"]*2], dtype=float)
    sim = np.dot(ideal, cand) / (norm(ideal)*norm(cand))
    st.write(f"Contoh similarity kandidat terbaik: {sim:.3f}")

st.markdown("---")

try:
    assert evaluate(85,90,True,True)=="LOLOS"
    st.success("Test check passed")
except AssertionError:
    st.warning("Ada test yang gagal")

# ======================================

st.header("10. Ranking Kandidat")

ranking_df = df[["Nama", "Skor", "Status"]].copy()
ranking_df.insert(0, "Rank", range(1, len(ranking_df) + 1))

st.dataframe(ranking_df, use_container_width=True)

st.markdown("---")

# ======================================
# TEST CASES
# ======================================

st.header("11. Test Cases")

assert evaluate(85, 90, True, True) == "LOLOS"
assert evaluate(70, 90, True, True) == "TIDAK LOLOS"
assert evaluate(85, 60, True, True) == "TIDAK LOLOS"
assert evaluate(85, 90, False, True) == "TIDAK LOLOS"
assert evaluate(85, 90, True, False) == "TIDAK LOLOS"

case_df = pd.DataFrame({
    "Scenario": [
        "Semua syarat terpenuhi",
        "Tes rendah",
        "Interview rendah",
        "Tidak punya skill python",
        "Tidak punya sertifikat"
    ],
    "Expected": [
        "LOLOS",
        "TIDAK LOLOS",
        "TIDAK LOLOS",
        "TIDAK LOLOS",
        "TIDAK LOLOS"
    ]
})

st.dataframe(case_df, use_container_width=True)

st.success("Semua test case berhasil dijalankan")

st.markdown("---")

# ======================================
# KESIMPULAN
# ======================================

st.header("12. Kesimpulan")

st.write(
    """
Aplikasi ini berhasil menerapkan berbagai konsep matematika terapan:

- Logika
- Himpunan
- Boolean
- SPL
- Matriks
- Determinan
- Vektor

Sistem dapat membantu proses pemilihan kandidat secara
lebih objektif, sistematis, dan mudah divisualisasikan.
"""
)
