import pandas as pd

from pipeline import build_decision_insights, build_recruiter_export, build_scenario_plan, flag_kpi_anomalies


def _sample_frames() -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    kpis = pd.DataFrame(
        [
            {"month": "2025-01", "arr": 1_000_000, "nrr_pct": 104, "dso_days": 32, "open_ar": 90_000, "collected_cash": 80_000},
            {"month": "2025-02", "arr": 1_025_000, "nrr_pct": 106, "dso_days": 29, "open_ar": 75_000, "collected_cash": 88_000},
        ]
    )
    risks = pd.DataFrame(
        [
            {"account_name": "Alpha", "risk_score": 82, "open_ar": 24_000},
        ]
    )
    variance = pd.DataFrame(
        [
            {"arr_variance": -8_000, "cash_variance": -2_000, "ar_variance": 5_000},
            {"arr_variance": 12_000, "cash_variance": 3_000, "ar_variance": -4_000},
        ]
    )
    return kpis, risks, variance


def test_decision_insights_are_actionable() -> None:
    kpis, risks, variance = _sample_frames()
    insights = build_decision_insights(kpis, risks, variance)
    assert len(insights) == 4
    assert all(item["insight"] and item["action"] and item["tone"] for item in insights)


def test_scenario_plan_contains_custom_case() -> None:
    kpis, _, _ = _sample_frames()
    scenarios = build_scenario_plan(kpis, arr_growth_adjustment_pct=3, collection_rate_adjustment_pct=2)
    assert scenarios["scenario"].tolist() == ["Downside", "Base", "Upside", "Custom"]
    assert scenarios.loc[scenarios["scenario"] == "Base", "arr_delta"].iloc[0] == 0


def test_collection_adjustment_changes_cash_and_open_ar() -> None:
    kpis, _, _ = _sample_frames()
    downside = build_scenario_plan(
        kpis,
        collection_rate_adjustment_pct=-3,
    ).set_index("scenario")
    upside = build_scenario_plan(
        kpis,
        collection_rate_adjustment_pct=3,
    ).set_index("scenario")

    assert downside.loc["Custom", "projected_cash"] < upside.loc["Custom", "projected_cash"]
    assert downside.loc["Custom", "projected_open_ar"] > upside.loc["Custom", "projected_open_ar"]
    assert downside.loc["Custom", "cash_delta"] < upside.loc["Custom", "cash_delta"]
    assert downside.loc["Custom", "collection_rate_pct"] < upside.loc["Custom", "collection_rate_pct"]


def test_anomaly_flags_handle_short_series() -> None:
    kpis, _, _ = _sample_frames()
    anomalies = flag_kpi_anomalies(kpis)
    assert len(anomalies) == 2
    assert not anomalies["is_anomaly"].any()


def test_recruiter_export_contains_decision_and_guardrails() -> None:
    kpis, risks, variance = _sample_frames()
    risks = pd.concat(
        [risks.assign(days_to_renewal=20)],
        ignore_index=True,
    )
    export = build_recruiter_export(kpis, risks, variance)
    assert "## What changed and what to do" in export
    assert "## Priority account queue" in export
    assert "## Interpretation guardrail" in export
