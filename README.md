# Fullstack Developer Technical Assessment

## How to Run

```
git clone https://github.com/CyriontradeCo/cyriontrade-fullstack.git
cd server && npm install && npm run dev
cd ../client && npm install && npm start
```


Open [http://localhost:3000](http://localhost:3000)

---

## Chart Integration Task

### Overview

Technical assessment for senior fullstack developers. Replace the existing Chart.js implementation with TradingView Lightweight Charts and implement advanced interactive features.

![Chart Preview](assets/chart.png)

---

## Objective

Migrate from Chart.js to TradingView Lightweight Charts and add interactive charting features that demonstrate senior-level expertise.

---

## Requirements

### 1. Chart Library Integration

Replace Chart.js with TradingView Lightweight Charts and implement multiple chart visualization types.

### 2. Interactive Features

Add interactive capabilities including tooltips, zoom, pan, and technical indicators.

### 3. User Interface

Build an intuitive control panel with chart controls, fullscreen mode, and export functionality.

### 4. Performance and Optimization

Ensure smooth performance with efficient data handling and proper state management using custom hooks.

---

## 🚀 TradingView Chart Implementation

### Overview

This implementation replaces the existing Chart.js visualization with TradingView Lightweight Charts to deliver a more performant, scalable, and feature-rich charting experience.

The architecture follows a separation of concerns approach. Chart rendering logic is encapsulated within a custom React hook (`useLightweightChart`), while the UI layer (`CoinInfo`) handles data fetching and user interactions. This improves maintainability and reusability.

A key part of the solution is the data transformation layer implemented via the `transformToOHLC` utility. Since the API provides raw price data, this function groups the data into intervals and converts it into Open, High, Low, Close (OHLC) format required for candlestick charts. This ensures compatibility with TradingView while improving readability and performance.

The custom hook manages the full chart lifecycle including initialization, updates, and cleanup. It dynamically supports multiple chart types (candlestick, line, area, histogram) and safely recreates chart instances when switching types, preventing memory leaks and runtime errors.

Interactive features include a floating tooltip powered by crosshair events, providing real-time price data. The tooltip adapts depending on the chart type, showing OHLC values for candlestick charts and simplified values for other chart types.

A control panel allows users to:
- Switch between chart types
- Toggle fullscreen mode
- Export charts as images

Fullscreen functionality is handled using the browser Fullscreen API with responsive resizing. Export functionality uses `html2canvas` to capture the full chart including axes and labels.

Performance optimizations include efficient use of React hooks, minimizing unnecessary re-renders, and proper cleanup of chart instances and event listeners.

Overall, this solution delivers a production-ready charting system with strong architecture, optimized performance, and a polished user experience.

---

##  Key Features

- Multiple chart types (Candlestick, Line, Area, Histogram)
- Custom OHLC data transformation
- Interactive tooltip with crosshair tracking
- Fullscreen chart support with dynamic resizing
- Export chart as image (with axes and labels)
- Optimized performance using custom React hooks

---

##  Screenshots

### Candlestick Chart
![Candlestick](src/docs/screencapture1.png)

### Line Chart
![Line](src/docs/screencapture2.png)

### Area Chart
![Area](src/docs/screencapture3.png)

### Histogram Chart
![Histogram](src/docs/screencapture4.png)

### Export Feature
![Export 1](src/docs/exportFeatureExample1.png)
![Export 2](src/docs/exportFeatureExample2.png)
![Export 3](src/docs/exportFeatureExample3.png)

---


##  Demo Video

 [Watch Demo Video](https://drive.google.com/file/d/1N_Yro0xrTg6NzRCuzjP1x_IOknlGvAky/view)

---

## Deliverables

- Updated chart implementation
- Custom hooks
- Documentation
- Screenshots and demo video

---

## Evaluation

| Area | Weight |
|------|--------|
| Code Quality & Architecture | 30% |
| Feature Implementation | 30% |
| Performance | 20% |
| User Experience | 10% |
| Unit Testing | 10% |

---

## Submission

Create branch `feature/tradingview-chart` and submit a pull request with implementation summary, screenshots, and documentation.

---

## Success Criteria

Deliver a production-quality chart implementation that demonstrates senior-level skills in architecture, performance optimization, and user experience design.

---

_Maintained by [Cyriontrade LLC](https://cyriontrade.com)_
