import csv
import json
import os

BASE = os.path.dirname(os.path.abspath(__file__))
TABLES = os.path.join(BASE, "reports", "tables")
DATA = os.path.join(BASE, "dashboard", "data")


def read_csv(name):
    with open(os.path.join(TABLES, name), newline="") as f:
        return list(csv.DictReader(f))


def to_float(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


# 1) Monthly trend ---------------------------------------------------------
trend = []
for row in read_csv("monthly_satisfaction_trend.csv"):
    trend.append({
        "review_month": row["review_month"],
        "reviews": int(row["reviews"]),
        "avg_rating": to_float(row["avg_rating"]),
        "positive_share": to_float(row["positive_share"]),
        "month_index": int(row["month_index"]),
    })
with open(os.path.join(DATA, "trend.json"), "w") as f:
    json.dump(trend, f, indent=2)


# 2) Feature importance (top 15 by abs_coefficient) ------------------------
feats = []
for row in read_csv("model_feature_importance.csv"):
    feats.append({
        "feature": row["feature"],
        "coefficient": to_float(row["coefficient"]),
        "abs_coefficient": to_float(row["abs_coefficient"]),
    })
feats.sort(key=lambda x: x["abs_coefficient"], reverse=True)
top_feats = feats[:15]
with open(os.path.join(DATA, "feature_importance.json"), "w") as f:
    json.dump(top_feats, f, indent=2)


# 3) Model metrics (array of one row) --------------------------------------
metrics = []
for row in read_csv("model_metrics.csv"):
    metrics.append({
        "accuracy": to_float(row["accuracy"]),
        "precision": to_float(row["precision"]),
        "recall": to_float(row["recall"]),
        "f1": to_float(row["f1"]),
        "roc_auc": to_float(row["roc_auc"]),
    })
with open(os.path.join(DATA, "model_metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)

print("trend rows:", len(trend))
print("feature rows (top15):", len(top_feats))
print("metric rows:", len(metrics))
