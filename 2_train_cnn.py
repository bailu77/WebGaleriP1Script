import os
<<<<<<< HEAD
import json
import time
import copy
=======
import time
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, classification_report, confusion_matrix
import matplotlib.pyplot as plt
import numpy as np

<<<<<<< HEAD
DATA_DIR = "dataset"
MODEL_SAVE_PATH = "model_cnn_galeri.pth"
CM_IMAGE_PATH = "confusion_matrix_cnn.png"
EXP_LOG_PATH = "hasil_eksperimen_cnn.json"
BATCH_SIZE = 16
=======
# =========================================================================
# 1. KONFIGURASI PELATIHAN
# =========================================================================
DATA_DIR = "dataset"
MODEL_SAVE_PATH = "model_cnn_galeri.pth"
CM_IMAGE_PATH = "confusion_matrix_cnn.png"
BATCH_SIZE = 16
EPOCHS = 15
LEARNING_RATE = 0.001
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
SEED = 42

torch.manual_seed(SEED)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
<<<<<<< HEAD
print(f"Perangkat komputasi: {device}\n")

# Augmentasi hanya diterapkan pada train set
=======
print(f"Menggunakan perangkat komputasi: {device}")

# =========================================================================
# 2. PRAPROSES & AUGMENTASI (HANYA PADA TRAIN SESUAI ATURAN PANDUAN)
# =========================================================================
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
train_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomRotation(degrees=15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

<<<<<<< HEAD
eval_transform = transforms.Compose([
=======
# Data test tidak boleh diaugmentasi agar evaluasi murni
test_transform = transforms.Compose([
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

train_dataset = datasets.ImageFolder(os.path.join(DATA_DIR, "train"), transform=train_transform)
<<<<<<< HEAD
val_dataset = datasets.ImageFolder(os.path.join(DATA_DIR, "validation"), transform=eval_transform)
test_dataset = datasets.ImageFolder(os.path.join(DATA_DIR, "test"), transform=eval_transform)

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
val_loader = DataLoader(val_dataset, batch_size=1, shuffle=False)
test_loader = DataLoader(test_dataset, batch_size=1, shuffle=False)

class_names = train_dataset.classes
print(f"Kelas: {class_names}")
print(f"Jumlah data -> Train: {len(train_dataset)} | Validation: {len(val_dataset)} | Test: {len(test_dataset)}\n")

def evaluate_split(model, loader):
    model.eval()
    y_true, y_pred, inf_times = [], [], []
    total_loss = 0.0
    criterion = nn.CrossEntropyLoss()

    with torch.no_grad():
        for inputs, labels in loader:
            inputs, labels = inputs.to(device), labels.to(device)
            t0 = time.time()
            outputs = model(inputs)
            _, predicted = torch.max(outputs, 1)
            t1 = time.time()

            loss = criterion(outputs, labels)
            total_loss += loss.item() * inputs.size(0)
            y_true.append(labels.item())
            y_pred.append(predicted.item())
            inf_times.append((t1 - t0) * 1000)

    avg_loss = total_loss / len(loader.dataset)
    acc = accuracy_score(y_true, y_pred) * 100
    macro_f1 = f1_score(y_true, y_pred, average="macro") * 100
    return avg_loss, acc, macro_f1, y_true, y_pred, float(np.mean(inf_times))

def run_experiment(exp_name, unfreeze_last_blocks, epochs, lr):
    print("=" * 60)
    print(f"EKSPERIMEN: {exp_name}")
    print("=" * 60)
    model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.DEFAULT)

    for param in model.features.parameters():
        param.requires_grad = False

    if unfreeze_last_blocks > 0:
        for layer in model.features[-unfreeze_last_blocks:]:
            for param in layer.parameters():
                param.requires_grad = True

    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, len(class_names))
    model = model.to(device)

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(filter(lambda p: p.requires_grad, model.parameters()), lr=lr)

    best_val_f1 = -1.0
    best_weights = copy.deepcopy(model.state_dict())
    best_val_acc = 0.0

    for epoch in range(1, epochs + 1):
        model.train()
        for inputs, labels in train_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            optimizer.zero_grad()
            loss = criterion(model(inputs), labels)
            loss.backward()
            optimizer.step()

        val_loss, val_acc, val_f1, _, _, _ = evaluate_split(model, val_loader)
        print(f"Epoch [{epoch:02d}/{epochs:02d}] - Val Loss: {val_loss:.4f} - Val Acc: {val_acc:.2f}% - Val Macro-F1: {val_f1:.2f}%")

        if val_f1 >= best_val_f1:
            best_val_f1 = val_f1
            best_val_acc = val_acc
            best_weights = copy.deepcopy(model.state_dict())

    model.load_state_dict(best_weights)
    print(f"Hasil Terbaik Validation [{exp_name}] -> Acc: {best_val_acc:.2f}% | Macro-F1: {best_val_f1:.2f}%\n")
    return model, best_val_acc, best_val_f1

# Jalankan 2 eksperimen terkontrol: Frozen vs Fine-Tuned
model_frozen, val_acc_frozen, val_f1_frozen = run_experiment(
    exp_name="MobileNetV2 Frozen Feature Extractor",
    unfreeze_last_blocks=0,
    epochs=12,
    lr=0.001
)

model_finetuned, val_acc_ft, val_f1_ft = run_experiment(
    exp_name="MobileNetV2 Fine-Tuned (4 Blok Akhir Terbuka)",
    unfreeze_last_blocks=4,
    epochs=12,
    lr=0.0002
)

# Pilih model terbaik berdasarkan skor validation
if val_f1_ft >= val_f1_frozen:
    best_model = model_finetuned
    selected_name = "MobileNetV2 Fine-Tuned"
else:
    best_model = model_frozen
    selected_name = "MobileNetV2 Frozen"

print("=" * 60)
print("RINGKASAN PERBANDINGAN EKSPERIMEN VALIDATION SET")
print("=" * 60)
print(f"1. Frozen     -> Val Acc: {val_acc_frozen:.2f}% | Val Macro-F1: {val_f1_frozen:.2f}%")
print(f"2. Fine-Tuned -> Val Acc: {val_acc_ft:.2f}% | Val Macro-F1: {val_f1_ft:.2f}%")
print(f"Model Terpilih untuk Uji Akhir: {selected_name}\n")

# Evaluasi final pada test set independen
_, test_acc, test_f1, y_true, y_pred, avg_inf_ms = evaluate_split(best_model, test_loader)
test_prec = precision_score(y_true, y_pred, average="macro", zero_division=0) * 100
test_rec = recall_score(y_true, y_pred, average="macro", zero_division=0) * 100

print("=" * 60)
print(f"HASIL EVALUASI AKHIR TEST SET ({selected_name})")
print("=" * 60)
print(f"Akurasi Test      : {test_acc:.2f}%")
print(f"Macro-F1 Score    : {test_f1:.2f}%")
print(f"Macro Precision   : {test_prec:.2f}%")
print(f"Macro Recall      : {test_rec:.2f}%")
print(f"Waktu Inferensi   : {avg_inf_ms:.2f} ms / gambar")
print("-" * 60)
print(classification_report(y_true, y_pred, target_names=class_names, zero_division=0))

# Simpan model terbaik, log eksperimen, dan confusion matrix
torch.save({
    "model_state_dict": best_model.state_dict(),
    "class_names": class_names,
    "selected_experiment": selected_name,
    "accuracy": test_acc,
    "macro_f1": test_f1
}, MODEL_SAVE_PATH)

with open(EXP_LOG_PATH, "w", encoding="utf-8") as f:
    json.dump({
        "eksperimen_1_frozen": {"val_accuracy": round(val_acc_frozen, 2), "val_macro_f1": round(val_f1_frozen, 2)},
        "eksperimen_2_finetuned": {"val_accuracy": round(val_acc_ft, 2), "val_macro_f1": round(val_f1_ft, 2)},
        "model_terpilih": selected_name,
        "test_metrics": {
            "accuracy": round(test_acc, 2),
            "macro_f1": round(test_f1, 2),
            "precision": round(test_prec, 2),
            "recall": round(test_rec, 2),
            "inference_ms": round(avg_inf_ms, 2)
        }
    }, f, indent=2)

=======
test_dataset = datasets.ImageFolder(os.path.join(DATA_DIR, "test"), transform=test_transform)

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=1, shuffle=False)

class_names = train_dataset.classes
print(f"Kelas terdeteksi: {class_names}")
print(f"Jumlah data latih: {len(train_dataset)} | Jumlah data uji: {len(test_dataset)}\n")

# =========================================================================
# 3. ARSITEKTUR TRANSFER LEARNING (MOBILENETV2)
# =========================================================================
model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.DEFAULT)

# Bekukan bobot ekstraksi fitur awal agar pelatihan cepat & tidak overfitting
for param in model.features.parameters():
    param.requires_grad = False

# Sesuaikan layer klasifikasi akhir menjadi 3 kelas (Foto, Ilustrasi, Poster)
in_features = model.classifier[1].in_features
model.classifier[1] = nn.Linear(in_features, len(class_names))
model = model.to(device)

criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.classifier.parameters(), lr=LEARNING_RATE)

# =========================================================================
# 4. PROSES PELATIHAN (TRAINING)
# =========================================================================
print("Memulai pelatihan model CNN...")
start_train_time = time.time()

for epoch in range(1, EPOCHS + 1):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for inputs, labels in train_loader:
        inputs, labels = inputs.to(device), labels.to(device)

        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * inputs.size(0)
        _, predicted = torch.max(outputs, 1)
        total += labels.size(0)
        correct += (predicted == labels).sum().item()

    epoch_loss = running_loss / total
    epoch_acc = (correct / total) * 100
    print(f"Epoch [{epoch:02d}/{EPOCHS:02d}] - Loss: {epoch_loss:.4f} - Akurasi Train: {epoch_acc:.2f}%")

train_duration = time.time() - start_train_time
print(f"\nPelatihan selesai dalam {train_duration:.2f} detik.\n")

# =========================================================================
# 5. EVALUASI PADA DATA UJI INDEPENDEN (TEST SET)
# =========================================================================
model.eval()
y_true = []
y_pred = []
misclassified_samples = []
inference_times = []

with torch.no_grad():
    for idx, (inputs, labels) in enumerate(test_loader):
        inputs = inputs.to(device)
        
        t0 = time.time()
        outputs = model(inputs)
        probs = torch.softmax(outputs, dim=1)
        conf, predicted = torch.max(probs, 1)
        t1 = time.time()

        inference_times.append((t1 - t0) * 1000) # dalam milidetik
        true_idx = labels.item()
        pred_idx = predicted.item()

        y_true.append(true_idx)
        y_pred.append(pred_idx)

        # Catat contoh gambar yang salah ditebak untuk bahan laporan
        if true_idx != pred_idx:
            img_path, _ = test_dataset.samples[idx]
            misclassified_samples.append({
                "file": os.path.basename(img_path),
                "asli": class_names[true_idx],
                "prediksi": class_names[pred_idx],
                "confidence": f"{conf.item()*100:.1f}%"
            })

# Hitung seluruh metrik wajib proposal
acc = accuracy_score(y_true, y_pred) * 100
macro_f1 = f1_score(y_true, y_pred, average="macro") * 100
precision = precision_score(y_true, y_pred, average="macro", zero_division=0) * 100
recall = recall_score(y_true, y_pred, average="macro", zero_division=0) * 100
avg_inf_time = np.mean(inference_times)

print("=" * 55)
print("HASIL EVALUASI MODEL CNN (DATA UJI INDEPENDEN)")
print("=" * 55)
print(f"Akurasi Test      : {acc:.2f}% (Target minimal: 85.00%)")
print(f"Macro-F1 Score    : {macro_f1:.2f}%")
print(f"Macro Precision   : {precision:.2f}%")
print(f"Macro Recall      : {recall:.2f}%")
print(f"Waktu Inferensi   : {avg_inf_time:.2f} ms / gambar")
print("-" * 55)
print("\nDetail Laporan Klasifikasi per Kelas:")
print(classification_report(y_true, y_pred, target_names=class_names, zero_division=0))

# Catat contoh kegagalan prediksi
print("Contoh Kegagalan Prediksi (Misclassified):")
if len(misclassified_samples) == 0:
    print("- Tidak ada kesalahan prediksi pada set data uji.")
else:
    for item in misclassified_samples:
        print(f"- {item['file']} | Asli: {item['asli']} -> Terbaca: {item['prediksi']} ({item['confidence']})")

# =========================================================================
# 6. SIMPAN CHECKPOINT MODEL & GAMBAR CONFUSION MATRIX
# =========================================================================
torch.save({
    "model_state_dict": model.state_dict(),
    "class_names": class_names,
    "accuracy": acc,
    "macro_f1": macro_f1
}, MODEL_SAVE_PATH)
print(f"\n[Tersimpan] Bobot model CNN disimpan ke: {MODEL_SAVE_PATH}")

# Simpan grafik Confusion Matrix untuk laporan
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
cm = confusion_matrix(y_true, y_pred)
fig, ax = plt.subplots(figsize=(6, 5))
im = ax.imshow(cm, interpolation="nearest", cmap=plt.cm.Blues)
ax.figure.colorbar(im, ax=ax)
ax.set(
    xticks=np.arange(len(class_names)),
    yticks=np.arange(len(class_names)),
    xticklabels=class_names,
    yticklabels=class_names,
<<<<<<< HEAD
    title=f"Confusion Matrix {selected_name} ({test_acc:.1f}%)",
    ylabel="Label Asli",
    xlabel="Prediksi Model"
)
=======
    title=f"Confusion Matrix CNN (Akurasi: {acc:.1f}%)",
    ylabel="Label Asli",
    xlabel="Prediksi Model"
)

>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
for i in range(len(class_names)):
    for j in range(len(class_names)):
        ax.text(j, i, format(cm[i, j], "d"), ha="center", va="center",
                color="white" if cm[i, j] > cm.max() / 2 else "black")

plt.tight_layout()
plt.savefig(CM_IMAGE_PATH, dpi=150)
<<<<<<< HEAD
print(f"[Tersimpan] {MODEL_SAVE_PATH}, {EXP_LOG_PATH}, dan {CM_IMAGE_PATH}")
=======
print(f"[Tersimpan] Gambar Confusion Matrix disimpan ke: {CM_IMAGE_PATH}")
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
