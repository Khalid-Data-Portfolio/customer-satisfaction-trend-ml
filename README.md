# Customer Satisfaction Trend Analysis with Machine Learning

## Project Overview

This portfolio case study analyzes customer review data to understand whether customer satisfaction is improving or declining over time. It combines exploratory data analysis, trend visualization, and a machine learning model that classifies whether a review indicates high customer satisfaction.

The project is designed as a client-facing analytics sample for restaurants, hotels, service providers, and online review-driven businesses that want to convert review data into measurable satisfaction insights.

## Business Questions

- Is customer satisfaction increasing or decreasing over time?
- What is the monthly average rating?
- What share of reviews indicates high satisfaction?
- Which cities or locations show stronger average satisfaction?
- Can review text and business signals predict high-satisfaction reviews?
- What are the strongest model signals linked to satisfaction?

## Dataset

The analysis uses a public Yelp restaurant reviews sentiment dataset from Zenodo. The dataset includes review text, dates, ratings, sentiment labels, business names, city/state information, and business-level review signals.

More details are available in [data_sources.md](data_sources.md).

## Methodology

The private implementation includes data cleaning, date preparation, monthly trend analysis, text feature extraction, exploratory visualization, and supervised machine learning classification.

The public portfolio version keeps only the presentation outputs: reports, figures, summary tables, and a structured notebook summary. Raw data, reusable scripts, trained model files, and prediction examples are intentionally excluded.

## Key Results

- Months analyzed: 113
- First analyzed month: 2005-07
- Last analyzed month: 2018-10
- Average rating in the first 6 months: 3.759
- Average rating in the last 6 months: 4.014
- Rating change: +0.255
- High-satisfaction review share increased from 64.9% to 73.9%
- Model accuracy: 87.84%
- ROC AUC: 95.07%

## Visual Outputs

### Monthly Average Rating

![Monthly Average Rating](reports/figures/monthly_average_rating.png)

### Monthly High-Satisfaction Share

![Monthly Positive Share](reports/figures/monthly_positive_share.png)

### Sentiment Distribution

![Sentiment Distribution](reports/figures/sentiment_distribution.png)

### Top Cities by Average Rating

![Top Cities](reports/figures/top_cities_average_rating.png)

### Most Important Model Signals

![Model Signals](reports/figures/model_top_signals.png)

## Portfolio Contents

```text
notebooks/
  customer_satisfaction_trend_case_study_summary.ipynb

reports/
  executive_report_ar.md
  figures/
  tables/

data_sources.md
```

## Important Note

This repository is a public portfolio presentation version. It demonstrates the analytical approach and final client-style outputs without publishing raw datasets, trained model artifacts, or reusable production code.
