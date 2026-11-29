import json
from backend_server import generate_llm_description

scenarios = [
    {"id": 1, "title": "Poster Seminar Nasional AI 2026", "category": "Poster", "confidence": 98.4, "notes": "Acara himpunan mahasiswa informatika"},
    {"id": 2, "title": "Senja di Tepian Sungai Mahakam", "category": "Foto", "confidence": 96.1, "notes": "Diambil menggunakan kamera mirrorless sore hari"},
    {"id": 3, "title": "Karakter Maskot Nusantara", "category": "Ilustrasi", "confidence": 94.7, "notes": "Ilustrasi vektor 2D untuk kampanye budaya"},
    {"id": 4, "title": "Poster Lomba Desain UI/UX", "category": "Poster", "confidence": 97.2, "notes": "Informasi pendaftaran dan hadiah kompetisi"},
    {"id": 5, "title": "Potret Pengrajin Tenun Samarinda", "category": "Foto", "confidence": 99.0, "notes": "Dokumentasi kegiatan UMKM lokal"},
    {"id": 6, "title": "Sampul Buku Cerita Anak", "category": "Ilustrasi", "confidence": 91.5, "notes": "Cat air digital bertema petualangan hutan"},
    {"id": 7, "title": "Poster Kampanye Bebas Sampah Plastik", "category": "Poster", "confidence": 95.8, "notes": "Tugas mata kuliah komunikasi visual"},
    {"id": 8, "title": "Arsitektur Masjid Islamic Center", "category": "Foto", "confidence": 97.9, "notes": "Sudut pandang wide-angle saat langit cerah"},
    {"id": 9, "title": "Infografis Keamanan Siber", "category": "Ilustrasi", "confidence": 89.6, "notes": "Ilustrasi edukasi pencegahan phishing"},
    {"id": 10, "title": "Poster Pameran Tugas Akhir Multimedia", "category": "Poster", "confidence": 96.5, "notes": "Jadwal pameran karya mahasiswa semester 5"}
]

results = []
md_lines = ["# Bukti Pengujian 10 Skenario Deskripsi Otomatis LLM\n"]

for sc in scenarios:
    desc, source = generate_llm_description(sc["title"], sc["category"], sc["confidence"], sc["notes"])
    item = {**sc, "draft_description": desc, "llm_source": source}
    results.append(item)

    md_lines.append(f"### Skenario {sc['id']}: {sc['title']}")
    md_lines.append(f"- **Kategori CNN:** {sc['category']} ({sc['confidence']}%)")
    md_lines.append(f"- **Catatan Input:** {sc['notes']}")
    md_lines.append(f"- **Sumber Generator:** `{source}`")
    md_lines.append(f"- **Output Deskripsi:** {desc}\n")
    print(f"[Skenario {sc['id']:02d} OK] ({source}) -> {sc['title']}")

with open("bukti_10_skenario_llm.json", "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

with open("bukti_10_skenario_llm.md", "w", encoding="utf-8") as f:
    f.write("\n".join(md_lines))

print("\nSelesai! Tersimpan ke bukti_10_skenario_llm.json dan bukti_10_skenario_llm.md")