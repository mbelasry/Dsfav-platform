"""Train the transparent DSFAV classifier from explicitly labelled CSV rows."""

import argparse
import csv
import json
from pathlib import Path

import numpy as np

from dsfav_dsp.ai.classifier import SYNTHETIC_DATA_LABEL, train_classifier
from dsfav_dsp.ai.features import FEATURE_NAMES


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_path", type=Path, help="CSV with named features and clamp column")
    parser.add_argument("output_path", type=Path, help="versioned JSON model output")
    parser.add_argument("--label-column", default="clamp")
    parser.add_argument("--seed", type=int, default=17)
    args = parser.parse_args()

    with args.csv_path.open(newline="", encoding="utf-8") as source:
        reader = csv.DictReader(source)
        required = set(FEATURE_NAMES) | {args.label_column}
        if reader.fieldnames is None or not required.issubset(reader.fieldnames):
            parser.error(f"CSV columns required: {', '.join((*FEATURE_NAMES, args.label_column))}")
        try:
            rows = list(reader)
            features = np.asarray(
                [[float(row[name]) for name in FEATURE_NAMES] for row in rows], dtype=np.float64
            )
            labels = np.asarray([int(row[args.label_column]) for row in rows], dtype=np.int64)
        except (TypeError, ValueError, KeyError) as exc:
            parser.error(f"invalid numeric CSV value: {exc}")

    model = train_classifier(
        features,
        labels,
        seed=args.seed,
        training_data_label=SYNTHETIC_DATA_LABEL,
    )
    model.save(args.output_path)
    print(
        json.dumps(
            {
                "model_version": model.version,
                "training_data_label": model.training_data_label,
                "metrics": model.metrics,
                "output": str(args.output_path),
            },
            ensure_ascii=False,
            sort_keys=True,
        )
    )


if __name__ == "__main__":
    main()
