import { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  HistogramSeries,
} from "lightweight-charts";

export const useLightweightChart = (
  containerRef,
  data,
  chartType,
  chartApiRef = null
) => {
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const tooltipRef = useRef(null);
  const readyRef = useRef(false);

  // MAIN CHART CREATION - Now depends on containerRef.current being available
  useEffect(() => {
    const container = containerRef.current;
    
    console.log(" [HOOK] useEffect triggered");
    console.log("  - container exists?", !!container);
    console.log("  - chartType:", chartType);
    console.log("  - data length:", data?.length);

    if (!container) {
      console.log(" [HOOK] No container, skipping chart creation");
      return;
    }

    // =========================
    // CLEANUP OLD CHART
    // =========================
    if (chartRef.current) {
      console.log("🧹 [HOOK] Cleaning up old chart");
      try {
        chartRef.current.remove();
      } catch (e) {
        console.log("Error removing chart:", e);
      }

      chartRef.current = null;
      seriesRef.current = null;
      readyRef.current = false;

      if (chartApiRef) {
        chartApiRef.current = null;
      }
    }

    // =========================
    // CREATE CHART
    // =========================
    console.log(" [HOOK] Creating new chart");
    const chart = createChart(container, {
      width: container.clientWidth || 600,
      height: 500,
      layout: {
        background: { color: "#0d1117" },
        textColor: "#d1d4dc",
      },
      grid: {
        vertLines: { color: "#1f2937" },
        horzLines: { color: "#1f2937" },
      },
      rightPriceScale: {
        borderColor: "#374151",
      },
      timeScale: {
        borderColor: "#374151",
      },
      crosshair: {
        mode: 1,
      },
    });

    chartRef.current = chart;
    console.log(" [HOOK] Chart created successfully");

    if (chartApiRef) {
      chartApiRef.current = chart;
    }

    // =========================
    // CREATE SERIES BASED ON CHART TYPE
    // =========================
    console.log(" [HOOK] Creating series for chart type:", chartType);
    let series;
    
    switch (chartType) {
      case "line":
        series = chart.addSeries(LineSeries);
        console.log("  - Added LineSeries");
        break;
      case "area":
        series = chart.addSeries(AreaSeries);
        console.log("  - Added AreaSeries");
        break;
      case "histogram":
        series = chart.addSeries(HistogramSeries);
        console.log("  - Added HistogramSeries");
        break;
      case "candlestick":
      default:
        series = chart.addSeries(CandlestickSeries);
        console.log("  - Added CandlestickSeries");
        break;
    }

    seriesRef.current = series;

    // =========================
    // SET DATA IMMEDIATELY IF AVAILABLE
    // =========================
    if (data && data.length > 0) {
      console.log(" [HOOK] Setting initial data, points:", data.length);
      let formattedData;
      
      if (chartType === "line" || chartType === "area" || chartType === "histogram") {
        formattedData = data.map((d) => ({
          time: d.time,
          value: d.close,
        }));
      } else {
        formattedData = data;
      }
      
      console.log("  - First formatted point:", formattedData[0]);
      series.setData(formattedData);
      chart.timeScale().fitContent();
      console.log("  - Data set and chart fitted");
    } else {
      console.log(" [HOOK] No data available at initialization");
    }

    // =========================
    // TOOLTIP
    // =========================
    const tooltip = document.createElement("div");
    tooltip.style.position = "absolute";
    tooltip.style.display = "none";
    tooltip.style.padding = "8px 10px";
    tooltip.style.background = "#111827";
    tooltip.style.color = "#fff";
    tooltip.style.borderRadius = "8px";
    tooltip.style.fontSize = "12px";
    tooltip.style.pointerEvents = "none";
    tooltip.style.zIndex = "999";
    tooltip.style.boxShadow = "0 4px 12px rgba(0,0,0,0.4)";
    tooltip.style.whiteSpace = "nowrap";
    tooltip.style.fontFamily = "monospace";

    container.appendChild(tooltip);
    tooltipRef.current = tooltip;

    // =========================
    // CROSSHAIR TOOLTIP
    // =========================
    chart.subscribeCrosshairMove((param) => {
      if (!param || !param.point || !param.seriesData) {
        tooltip.style.display = "none";
        return;
      }

      const priceData = param.seriesData.get(series);

      if (!priceData) {
        tooltip.style.display = "none";
        return;
      }

      tooltip.style.display = "block";
      tooltip.style.left = param.point.x + 15 + "px";
      tooltip.style.top = param.point.y + 15 + "px";

      if (
        chartType === "line" ||
        chartType === "area" ||
        chartType === "histogram"
      ) {
        tooltip.innerHTML = `
          <div><strong>Price:</strong> $${priceData.value?.toFixed(2)}</div>
          <div><strong>Time:</strong> ${new Date(priceData.time * 1000).toLocaleString()}</div>
        `;
      } else {
        tooltip.innerHTML = `
          <div><strong>Open:</strong> $${priceData.open.toFixed(2)}</div>
          <div><strong>High:</strong> $${priceData.high.toFixed(2)}</div>
          <div><strong>Low:</strong> $${priceData.low.toFixed(2)}</div>
          <div><strong>Close:</strong> $${priceData.close.toFixed(2)}</div>
          <div><strong>Time:</strong> ${new Date(priceData.time * 1000).toLocaleString()}</div>
        `;
      }
    });

    // =========================
    // RESIZE HANDLER
    // =========================
    const handleResize = () => {
      if (!chartRef.current) return;
      chartRef.current.applyOptions({
        width: container.clientWidth,
        height: container.clientHeight || 500,
      });
      chartRef.current.timeScale().fitContent();
    };

    // =========================
    // FULLSCREEN HANDLER
    // =========================
    const handleFullscreenChange = () => {
      if (!chartRef.current) return;
      const isFullscreen = document.fullscreenElement;
      setTimeout(() => {
        if (chartRef.current) {
          chartRef.current.applyOptions({
            width: isFullscreen ? window.innerWidth : container.clientWidth,
            height: isFullscreen ? window.innerHeight - 100 : 500,
          });
          chartRef.current.timeScale().fitContent();
        }
      }, 100);
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    readyRef.current = true;

    return () => {
      console.log("🧹 [HOOK] Cleanup");
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);

      if (tooltipRef.current) {
        tooltipRef.current.remove();
      }

      try {
        chart.remove();
      } catch (e) {}
    };
  }, [chartType, containerRef.current]); // Add containerRef.current as dependency

  // =========================
  // UPDATE DATA WHEN DATA CHANGES
  // =========================
  useEffect(() => {
    console.log(" [HOOK] Data update effect triggered");
    console.log("  - seriesRef.current exists?", !!seriesRef.current);
    console.log("  - data length:", data?.length);
    console.log("  - chartType:", chartType);
    
    if (!seriesRef.current) {
      console.log(" [HOOK] No series available, skipping data update");
      return;
    }
    
    if (!data?.length) {
      console.log(" [HOOK] No data to set");
      return;
    }

    let formattedData;
    
    if (chartType === "line" || chartType === "area" || chartType === "histogram") {
      formattedData = data.map((d) => ({
        time: d.time,
        value: d.close,
      }));
    } else {
      formattedData = data;
    }
    
    console.log(" [HOOK] Setting data, points:", formattedData.length);
    console.log("  - First data point:", formattedData[0]);
    console.log("  - Last data point:", formattedData[formattedData.length - 1]);
    
    seriesRef.current.setData(formattedData);
    
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
      console.log("  - Chart fitted to content");
    }
  }, [data, chartType]);
};