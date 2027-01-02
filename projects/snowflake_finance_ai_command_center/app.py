from __future__ import annotations

import plotly.graph_objects as go
import pandas as pd
import numpy as np
import plotly.express as px
import streamlit as st

from pipeline import (
    build_ai_brief,
    build_decision_insights,
    build_demo_frames,
    build_recruiter_export,
    build_scenario_plan,
    flag_kpi_anomalies,
    run_finance_copilot,
)


st.set_page_config(
    page_title="Snowflake Finance AI Command Center",
    page_icon="❄️",
    layout="wide",
    initial_sidebar_state="expanded",
)


@st.cache_data
def load_frames() -> dict[str, pd.DataFrame]:
    return build_demo_frames()


def _favorable_label(metric_name: str, variance_value: float) -> str:
    if metric_name == "ar":
        return "Favorable" if variance_value <= 0 else "Unfavorable"
    return "Favorable" if variance_value >= 0 else "Unfavorable"


def _delta_color(metric_name: str) -> str:
    return "inverse" if metric_name == "ar" else "normal"


def _style_chart(fig: go.Figure, height: int = 470) -> go.Figure:
    fig.update_layout(
        height=height,
        margin={"l": 24, "r": 24, "t": 78, "b": 145},
        paper_bgcolor="#07111F",
        plot_bgcolor="#07111F",
        font={"color": "#F8FAFC", "family": "Inter, Arial, sans-serif", "size": 14},
        title={
            "font": {"color": "#F8FAFC", "size": 18},
            "x": 0.02,
            "xanchor": "left",
        },
        legend={
            "font": {"color": "#E2E8F0", "size": 12},
            "orientation": "h",
            "yanchor": "top",
            "y": -0.24,
            "xanchor": "left",
            "x": 0,
        },
        hoverlabel={"bgcolor": "#111827", "font_color": "#F8FAFC"},
    )
    fig.update_xaxes(
        title_font={"color": "#CBD5E1", "size": 14},
        tickfont={"color": "#E2E8F0", "size": 12},
        automargin=True,
        tickangle=0,
        showgrid=False,
    )
    fig.update_yaxes(
        title_font={"color": "#CBD5E1", "size": 14},
        tickfont={"color": "#E2E8F0", "size": 12},
        automargin=True,
        gridcolor="rgba(148, 163, 184, 0.18)",
        zerolinecolor="rgba(148, 163, 184, 0.32)",
    )
    return fig


st.markdown(
    """
    <style>
      .stApp, .stApp p, .stApp span, .stApp label, .stApp li,
      [data-testid="stMarkdownContainer"], [data-testid="stMetricLabel"],
      [data-testid="stMetricValue"], [data-testid="stCaptionContainer"] {
        color: #f8fafc !important;
      }
      h1, h2, h3, h4, h5, h6 { color: #f8fafc !important; }
      [data-testid="stDataFrame"] { border-radius: 12px; }
      [data-testid="stVerticalBlockBorderWrapper"] {
        background: #0f172a;
        border-color: #334155;
      }
      div[data-testid="stMarkdownContainer"] code {
        color: #dbeafe !important;
        background: #1e293b !important;
      }
      .stTabs [data-baseweb="tab"] { color: #cbd5e1; }
      .stTabs [aria-selected="true"] { color: #ffffff; }
    </style>
    """,
    unsafe_allow_html=True,
)


frames = load_frames()
kpis = frames["mart_finance_kpis"].copy()
risks = frames["mart_account_risk"].copy()
variance = frames["mart_finance_variance_bridge"].copy()
events = frames["billing_events"].copy()
latest = kpis.iloc[-1]
latest_var = variance.iloc[-1]
decision_insights = build_decision_insights(kpis, risks, variance)
anomalies = flag_kpi_anomalies(kpis)


st.title("❄️ Snowflake Finance AI Command Center")
st.caption(
    "Snowflake-style finance analytics demo with bronze/silver/gold SQL layers, executive KPI marts, collections risk, "
    "and AI-ready narrative outputs for finance analytics workflows."
)

with st.sidebar:
    st.markdown("### Why this project fits")
    st.markdown("- Finance KPI modeling: ARR, NRR, open A/R, DSO, churn")
    st.markdown("- Analytics engineering patterns: layered SQL marts")
    st.markdown("- AI workflow: executive brief generated from curated KPI + risk views")
    st.markdown("- Snowflake-ready design: straightforward port from local SQL marts to Snowflake schemas")
    st.markdown("### Recruiter walkthrough")
    st.markdown("1. Start in **Decision Cockpit**")
    st.markdown("2. Adjust the scenario assumptions")
    st.markdown("3. Review the account-risk queue")
    st.markdown("4. Export the executive brief")


m1, m2, m3, m4 = st.columns(4)
m1.metric("Latest ARR", f"${latest['arr']:,.0f}")
m2.metric("NRR", f"{latest['nrr_pct']:.1f}%")
m3.metric("Open A/R", f"${latest['open_ar']:,.0f}")
m4.metric("DSO", f"{latest['dso_days']:.1f} days")

m5, m6, m7 = st.columns(3)
m5.metric(
    "ARR vs Forecast",
    f"${latest_var['arr_variance']:,.0f}",
    delta=f"{latest_var['arr_variance']:+,.0f} ({_favorable_label('arr', latest_var['arr_variance'])})",
    delta_color=_delta_color("arr"),
)
m6.metric(
    "Cash vs Forecast",
    f"${latest_var['cash_variance']:,.0f}",
    delta=f"{latest_var['cash_variance']:+,.0f} ({_favorable_label('cash', latest_var['cash_variance'])})",
    delta_color=_delta_color("cash"),
)
m7.metric(
    "A/R vs Forecast",
    f"${latest_var['ar_variance']:,.0f}",
    delta=f"{latest_var['ar_variance']:+,.0f} ({_favorable_label('ar', latest_var['ar_variance'])})",
    delta_color=_delta_color("ar"),
)

tabs = st.tabs([
    "Decision Cockpit",
    "Executive KPIs",
    "Variance Bridge",
    "Account Risk",
    "Segment & Region Drilldown",
    "AI Brief",
    "Finance Copilot",
    "Source Sample",
])

with tabs[0]:
    st.markdown("### Decision Cockpit")
    st.caption("A plain-language view of what changed, why it matters, and which action to take next.")

    insight_columns = st.columns(2)
    for index, item in enumerate(decision_insights):
        with insight_columns[index % 2]:
            with st.container(border=True):
                st.markdown(f"#### {item['title']}")
                st.markdown(item["insight"])
                st.markdown(f"**Recommended action:** {item['action']}")

    st.markdown("#### Scenario Planning")
    controls = st.columns(3)
    arr_adjustment = controls[0].slider("ARR growth adjustment (%)", -8.0, 8.0, 0.0, 0.5)
    collection_adjustment = controls[1].slider("Collection rate adjustment (%)", -8.0, 8.0, 1.0, 0.5)
    churn_adjustment = controls[2].slider("Churn adjustment (%)", -5.0, 5.0, 0.0, 0.5)
    scenarios = build_scenario_plan(
        kpis,
        arr_growth_adjustment_pct=arr_adjustment,
        collection_rate_adjustment_pct=collection_adjustment,
        churn_adjustment_pct=churn_adjustment,
    )
    scenario_left, scenario_right = st.columns(2, gap="large")
    with scenario_left:
        arr_scenario_chart = px.bar(
            scenarios,
            x="scenario",
            y="arr_delta",
            color="scenario",
            title="Revenue impact vs latest month",
            template="plotly_dark",
            text_auto="$.3s",
        )
        arr_scenario_chart.update_layout(showlegend=False)
        st.plotly_chart(_style_chart(arr_scenario_chart), width="stretch")
    with scenario_right:
        collection_scenario_chart = px.bar(
            scenarios,
            x="scenario",
            y="cash_delta",
            color="scenario",
            title="Collection impact vs latest month",
            template="plotly_dark",
            text_auto="$.3s",
        )
        collection_scenario_chart.update_layout(showlegend=False)
        st.plotly_chart(_style_chart(collection_scenario_chart), width="stretch")
    st.caption(
        "The collection control changes the implied collection rate from the latest "
        "month and updates projected cash and open A/R below."
    )
    st.dataframe(
        scenarios[[
            "scenario",
            "collection_rate_pct",
            "projected_arr",
            "projected_cash",
            "projected_open_ar",
            "projected_nrr_pct",
        ]],
        width="stretch",
        hide_index=True,
    )
    recruiter_brief = build_recruiter_export(kpis, risks, variance)
    st.download_button(
        "Download executive decision brief",
        data=recruiter_brief,
        file_name="snowflake_finance_executive_brief.md",
        mime="text/markdown",
        type="primary",
    )

    st.markdown("#### KPI Anomaly Review")
    anomaly_chart = px.scatter(
        anomalies,
        x="month",
        y="dso_days",
        color="is_anomaly",
        size="anomaly_score",
        title="Months requiring manual review (Robust multivariate KPI score)",
        template="plotly_dark",
    )
    st.plotly_chart(_style_chart(anomaly_chart), width="stretch")
    st.caption(
        "Anomaly flags prioritize review; they do not replace finance judgment. "
        "The score uses median absolute deviation across monthly KPI dimensions to identify unusual combinations."
    )

with tabs[1]:
    left, right = st.columns(2, gap="large")
    with left:
        trend = px.line(
            kpis,
            x="month",
            y=["arr", "collected_cash", "open_ar"],
            markers=True,
            template="plotly_dark",
            title="Revenue, Cash & Open A/R",
        )
        st.plotly_chart(_style_chart(trend), width="stretch")
    with right:
        rates = px.bar(
            kpis,
            x="month",
            y=["nrr_pct", "gross_revenue_retention_pct", "logo_churn_pct"],
            barmode="group",
            template="plotly_dark",
            title="Retention & Churn",
        )
        st.plotly_chart(_style_chart(rates), width="stretch")

    # Revenue Waterfall - showing expansion/contraction/churn drivers
    waterfall_data = kpis.tail(12).copy()
    waterfall_rows = []
    
    for idx, row in waterfall_data.iterrows():
        waterfall_rows.append({
            "month": pd.to_datetime(row["month"]).strftime("%b '%y"),
            "measure": "absolute",
            "value": row["prior_arr"] if idx == waterfall_data.index[0] else 0,
            "name": "Prior ARR" if idx == waterfall_data.index[0] else "",
            "is_start": idx == waterfall_data.index[0],
        })
        
        if row["expansion_arr"] > 0:
            waterfall_rows.append({
                "month": pd.to_datetime(row["month"]).strftime("%b '%y"),
                "measure": "relative",
                "value": row["expansion_arr"],
                "name": f"Expansion: ${row['expansion_arr']:,.0f}",
                "is_start": False,
            })
        
        if row["contraction_arr"] > 0:
            waterfall_rows.append({
                "month": pd.to_datetime(row["month"]).strftime("%b '%y"),
                "measure": "relative",
                "value": -row["contraction_arr"],
                "name": f"Contraction: ${row['contraction_arr']:,.0f}",
                "is_start": False,
            })
        
        if row["churned_arr"] > 0:
            waterfall_rows.append({
                "month": pd.to_datetime(row["month"]).strftime("%b '%y"),
                "measure": "relative",
                "value": -row["churned_arr"],
                "name": f"Churn: ${row['churned_arr']:,.0f}",
                "is_start": False,
            })
        
        waterfall_rows.append({
            "month": pd.to_datetime(row["month"]).strftime("%b '%y"),
            "measure": "total",
            "value": row["arr"],
            "name": "Current ARR",
            "is_start": False,
        })
    
    waterfall_df = pd.DataFrame(waterfall_rows)
    
    # Group by month and create waterfall for latest month
    latest_month_str = pd.to_datetime(latest["month"]).strftime("%b '%y")
    latest_waterfall = waterfall_df[waterfall_df["month"] == latest_month_str].copy()
    
    if not latest_waterfall.empty:
        fig = go.Figure(go.Waterfall(
            x=latest_waterfall["name"],
            y=latest_waterfall["value"],
            measure=latest_waterfall["measure"],
            connector={"line": {"color": "rgba(0, 150, 255, 0.5)"}},
            increasing={"marker": {"color": "rgba(76, 175, 80, 0.8)"}},
            decreasing={"marker": {"color": "rgba(244, 67, 54, 0.8)"}},
            totals={"marker": {"color": "rgba(66, 133, 244, 0.8)"}},
            textposition="outside",
            texttemplate="$%{y:,.0f}",
        ))
        fig.update_layout(
            title=f"ARR Waterfall - {latest_month_str}",
            showlegend=False,
            template="plotly_dark",
            height=500,
        )
        st.plotly_chart(_style_chart(fig, height=500), width="stretch")

    st.dataframe(kpis.tail(6), width="stretch", hide_index=True)

with tabs[2]:
    left, right = st.columns(2, gap="large")
    with left:
        variance_plot = px.bar(
            variance,
            x="month",
            y=["arr_variance", "cash_variance", "ar_variance"],
            barmode="group",
            template="plotly_dark",
            title="Forecast vs Actual",
        )
        st.plotly_chart(_style_chart(variance_plot), width="stretch")

    with right:
        nrr_plot = px.line(
            variance,
            x="month",
            y=["nrr_pct", "forecast_nrr_pct"],
            markers=True,
            template="plotly_dark",
            title="NRR: Actual vs Forecast",
        )
        st.plotly_chart(_style_chart(nrr_plot), width="stretch")

    st.dataframe(variance.tail(8), width="stretch", hide_index=True)

with tabs[3]:
    st.markdown("### Highest-Risk Accounts")
    st.dataframe(risks.head(15), width="stretch", hide_index=True)

    risk_plot = px.scatter(
        risks.head(40),
        x="adoption_score",
        y="open_ar",
        size="risk_score",
        color="segment",
        hover_name="account_name",
        template="plotly_dark",
        title="Risk Prioritization: Low Adoption + Open A/R + Near-Term Renewal",
    )
    st.plotly_chart(_style_chart(risk_plot, height=520), width="stretch")

with tabs[4]:
    st.markdown("### Segment and Region Performance Drilldown")
    latest_month = events["month"].max()
    latest_events = events[events["month"] == latest_month].copy()
    latest_events["open_ar"] = latest_events["billed_amount"] - latest_events["collected_amount"]

    agg_dim = st.radio("Drilldown Dimension", ["segment", "region"], horizontal=True)
    metric_options = ["arr", "collected_cash", "open_ar", "dso_days", "logo_churn_pct"]
    selected_metric = st.selectbox("Primary Metric", metric_options, index=0)

    grouped = (
        latest_events.groupby(agg_dim, as_index=False)
        .agg(
            accounts=("account_id", "nunique"),
            arr=("mrr", lambda s: float(s.sum() * 12.0)),
            billed_revenue=("billed_amount", "sum"),
            collected_cash=("collected_amount", "sum"),
            open_ar=("open_ar", "sum"),
            churned_accounts=("churn_flag", "sum"),
        )
    )
    grouped["dso_days"] = np.where(
        grouped["billed_revenue"] > 0,
        (grouped["open_ar"] / grouped["billed_revenue"]) * 30.0,
        0.0,
    )
    grouped["logo_churn_pct"] = np.where(
        grouped["accounts"] > 0,
        (grouped["churned_accounts"] / grouped["accounts"]) * 100.0,
        0.0,
    )

    chart = px.bar(
        grouped.sort_values(selected_metric, ascending=False),
        x=agg_dim,
        y=selected_metric,
        color=agg_dim,
        template="plotly_dark",
        title=f"Latest Month {selected_metric} by {agg_dim.title()}",
        text_auto=True,
    )
    st.plotly_chart(_style_chart(chart, height=500), width="stretch")

    cross = (
        latest_events.groupby(["segment", "region"], as_index=False)
        .agg(
            accounts=("account_id", "nunique"),
            arr=("mrr", lambda s: float(s.sum() * 12.0)),
            collected_cash=("collected_amount", "sum"),
            open_ar=("open_ar", "sum"),
        )
        .sort_values("arr", ascending=False)
    )
    st.dataframe(grouped, width="stretch", hide_index=True)
    st.markdown("#### Segment x Region Matrix")
    st.dataframe(cross, width="stretch", hide_index=True)

with tabs[5]:
    st.markdown("### AI-Ready Executive Narrative")
    st.info(build_ai_brief(kpis, risks))
    st.code(
        """Prompt starter:
Summarize the main drivers of monthly revenue movement, collections pressure, and renewal risk.
Prioritize enterprise accounts with high open A/R, falling adoption, or renewals in the next 90 days.
Return: executive summary, top 5 accounts to review, and recommended analyst follow-ups.""",
        language="text",
    )

with tabs[6]:
    st.markdown("### Finance Copilot (Curated Mart Grounding)")
    prompt = st.text_input(
        "Ask a finance analytics question",
        placeholder="Why is cash below forecast this month and which accounts should we review first?",
    )
    if st.button("Generate Answer", type="primary"):
        answer = run_finance_copilot(prompt, kpis, risks, variance, events)
        st.success(answer)

    st.markdown("**Suggested prompts**")
    st.markdown("- Explain the top variance drivers this month and what moved ARR most")
    st.markdown("- Which renewals are most at risk in 0-30, 31-60, and 61-90 day buckets?")
    st.markdown("- Which segment or region is driving collections underperformance?")

with tabs[7]:
    st.markdown("### Billing Event Sample")
    st.dataframe(events.head(25), width="stretch", hide_index=True)