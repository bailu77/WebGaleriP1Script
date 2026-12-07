import os
import json
import time
import copy
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, classification_report, confusion_matrix
import matplotlib.pyplot as plt
import numpy as np

DATA_DIR = "dataset"
MODEL_SAVE_PATH = "model_cnn_galeri.pth"
CM_IMAGE_PATH = "confusion_matrix_cnn.png"
EXP_LOG_PATH = "hasil_eksperimen_cnn.json"
BATCH_SIZE = 16
SEED = 42

torch.manual_seed(SEED)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Perangkat komputasi: {device}\n")

# Augmentasi hanya diterapkan pada train set
train_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomRotation(degrees=15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

eval_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

train_dataset = datasets.ImageFolder(os.path.join(DATA_DIR, "train"), transform=train_transform)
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

cm = confusion_matrix(y_true, y_pred)
fig, ax = plt.subplots(figsize=(6, 5))
im = ax.imshow(cm, interpolation="nearest", cmap=plt.cm.Blues)
ax.figure.colorbar(im, ax=ax)
ax.set(
    xticks=np.arange(len(class_names)),
    yticks=np.arange(len(class_names)),
    xticklabels=class_names,
    yticklabels=class_names,
    title=f"Confusion Matrix {selected_name} ({test_acc:.1f}%)",
    ylabel="Label Asli",
    xlabel="Prediksi Model"
)
for i in range(len(class_names)):
    for j in range(len(class_names)):
        ax.text(j, i, format(cm[i, j], "d"), ha="center", va="center",
                color="white" if cm[i, j] > cm.max() / 2 else "black")

plt.tight_layout()
plt.savefig(CM_IMAGE_PATH, dpi=150)
print(f"[Tersimpan] {MODEL_SAVE_PATH}, {EXP_LOG_PATH}, dan {CM_IMAGE_PATH}")