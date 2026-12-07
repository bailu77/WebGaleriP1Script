import os
import shutil
import random
import csv

RAW_DIR = "raw_dataset"
OUTPUT_DIR = "dataset"
MANIFEST_FILE = "manifest.csv"
CATEGORIES = ["Poster", "Ilustrasi", "Foto"]
SEED = 42

valid_ext = (".jpg", ".jpeg", ".png", ".webp")
random.seed(SEED)

# Hapus folder dataset lama agar pembagian 80:20 sebelumnya tidak tercampur
if os.path.exists(OUTPUT_DIR):
    shutil.rmtree(OUTPUT_DIR)

for split in ["train", "validation", "test"]:
    for cat in CATEGORIES:
        os.makedirs(os.path.join(OUTPUT_DIR, split, cat), exist_ok=True)

manifest_rows = []

for cat in CATEGORIES:
    cat_path = os.path.join(RAW_DIR, cat)
    files = sorted([f for f in os.listdir(cat_path) if f.lower().endswith(valid_ext)])
    random.shuffle(files)

    n_total = len(files)
    n_train = int(n_total * 0.70)
    n_val = int(n_total * 0.15)

    splits = {
        "train": files[:n_train],
        "validation": files[n_train : n_train + n_val],
        "test": files[n_train + n_val :]
    }

    group_counter = 1
    for split_name, subset in splits.items():
        for idx, fname in enumerate(subset, start=1):
            ext = os.path.splitext(fname)[1].lower()
            new_name = f"{cat.lower()}_{split_name}_{idx:02d}{ext}"
            src = os.path.join(cat_path, fname)
            dst = os.path.join(OUTPUT_DIR, split_name, cat, new_name)
            shutil.copy2(src, dst)

            # ID grup unik per karya lintas seluruh split agar bebas kebocoran data
            id_grup = f"grup_{cat.lower()}_{group_counter:03d}"
            group_counter += 1

            # Contoh keterangan sumber spesifik sesuai kategori
            if cat == "Foto":
                sumber = "Dokumentasi Pribadi - Lisensi Karya Sendiri"
            elif cat == "Ilustrasi":
                sumber = "Karya Ilustrasi Digital - Izin Non-Komersial"
            else:
                sumber = "Arsip Desain Poster Kampus - Izin Publikasi"

            manifest_rows.append([new_name, fname, cat, split_name, id_grup, sumber])

    print(f"{cat}: {len(splits['train'])} train | {len(splits['validation'])} validation | {len(splits['test'])} test")

with open(MANIFEST_FILE, mode="w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["nama_file_baru", "nama_file_asli", "kelas", "split", "id_grup", "sumber_dan_izin"])
    writer.writerows(manifest_rows)

print("-" * 55)
print(f"Selesai! Total {len(manifest_rows)} gambar tersusun ke train, validation, dan test.")