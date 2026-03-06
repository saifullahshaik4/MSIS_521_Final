"""
Scikit-learn preprocessing pipeline builder.

Creates a ColumnTransformer that handles numeric imputation
and categorical one-hot encoding with unknown-category safety.
"""

from __future__ import annotations

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def build_preprocessor(
    numeric_features: list[str],
    categorical_features: list[str],
) -> ColumnTransformer:
    """
    Build a ColumnTransformer for the given feature lists.

    - Numeric: median imputation (robust to outliers).
    - Categorical: most-frequent imputation + one-hot encoding.
      handle_unknown='ignore' ensures unseen categories at inference
      are silently zeroed rather than raising an error.

    Args:
        numeric_features: List of numeric column names.
        categorical_features: List of categorical column names.

    Returns:
        Unfitted ColumnTransformer ready to be included in a Pipeline.
    """
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )

    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, numeric_features),
            ("cat", categorical_transformer, categorical_features),
        ],
        remainder="drop",
    )

    return preprocessor


def get_feature_names(preprocessor: ColumnTransformer) -> list[str]:
    """
    Extract all feature names from a fitted ColumnTransformer.
    Works for both numeric pass-throughs and one-hot encoded categoricals.
    """
    names: list[str] = []

    for name, transformer, cols in preprocessor.transformers_:
        if name == "remainder":
            continue
        if hasattr(transformer, "named_steps"):
            last_step = list(transformer.named_steps.values())[-1]
            if hasattr(last_step, "get_feature_names_out"):
                names.extend(last_step.get_feature_names_out(cols))
                continue
        # Numeric pass-through
        names.extend(cols if isinstance(cols, list) else list(cols))

    return names
