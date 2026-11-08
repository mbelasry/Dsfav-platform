# Explainable learning layer

## Decision D-013

Use only transparent models: robust distance from a patient's locked baseline in a named feature space, plus multinomial logistic regression over the same measured features. Implement the classifier with the existing NumPy and SciPy stack; do not add a dependency.

The layer is a second opinion beside the deterministic rule engine. It may summarize feature evidence and provide a model estimate when a versioned model is available. Every estimate carries the session features, baseline values where applicable, model version, and training-data label. Until an approved real bench dataset is available, model artifacts and results are labelled exactly **Données synthétiques, non cliniques**.

The layer may not change the rule status, set a clinical threshold, raise an alert, or run while a patient's baseline is being built. It must fail closed when a model is missing or invalid. Synthetic training results demonstrate implementation behavior only; they do not establish clinical performance.

The logistic model uses a fixed seed and deterministic full-batch optimization. Training accepts only the four bench clamp labels `0`, `30`, `50`, and `75`, mapped to named classes; its artifact includes the feature order, model version, metrics, and data label so a prediction can be inspected and reproduced.
