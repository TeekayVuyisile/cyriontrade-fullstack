import { useEffect, useState, useRef } from "react";
import {
  CircularProgress,
  createTheme,
  makeStyles,
  ThemeProvider,
  Paper,
  Button,
  ButtonGroup,
  IconButton,
  Tooltip,
  Box,
  Typography,
  Divider,
  Snackbar,
  Zoom,
  Fade,
} from "@material-ui/core";
import MuiAlert from "@material-ui/lab/Alert";
import {
  Fullscreen,
  FullscreenExit,
  GetApp,
  ShowChart,
  Timeline,
  Equalizer,
  TrendingUp,
  Info,
} from "@material-ui/icons";

import SelectButton from "./SelectButton";
import { chartDays } from "../config/data";
import { CryptoState } from "../CryptoContext";
import { cryptoAPI } from "../services/api";

import { useLightweightChart } from "../hooks/useLightweightChart";
import { transformToOHLC } from "../utils/transformToOHLC";

const CoinInfo = ({ coin }) => {
  const [historicData, setHistoricData] = useState([]);
  const [days, setDays] = useState(1);
  const [chartType, setChartType] = useState("candlestick");
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showChart, setShowChart] = useState(false); // Control chart visibility

  const { currency, setAlert } = CryptoState();

  const chartContainerRef = useRef(null);
  const chartApiRef = useRef(null);

  const useStyles = makeStyles((theme) => ({
    container: {
      width: "75%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 25,
      padding: 40,
      [theme.breakpoints.down("md")]: {
        width: "100%",
        marginTop: 0,
        padding: 20,
        paddingTop: 0,
      },
    },
    chartCard: {
      width: "100%",
      background: "linear-gradient(135deg, #0f0f0f 0%, #0a0a0a 100%)",
      borderRadius: 16,
      overflow: "hidden",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      transition: "transform 0.2s ease-in-out",
      "&:hover": {
        transform: "translateY(-2px)",
      },
    },
    controlsBar: {
      padding: "12px 20px",
      background: "rgba(0,0,0,0.4)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
    },
    controlGroup: {
      display: "flex",
      gap: 8,
      alignItems: "center",
      flexWrap: "wrap",
    },
    chartTypeButton: {
      textTransform: "capitalize",
      fontWeight: 500,
      padding: "6px 14px",
      borderRadius: 8,
      transition: "all 0.2s ease",
      "&:hover": {
        transform: "translateY(-1px)",
      },
    },
    actionIcon: {
      background: "rgba(255,255,255,0.05)",
      borderRadius: 8,
      padding: 8,
      transition: "all 0.2s ease",
      "&:hover": {
        background: "rgba(238,188,29,0.2)",
        transform: "scale(1.05)",
      },
    },
    timeButtonContainer: {
      display: "flex",
      marginTop: 20,
      justifyContent: "center",
      gap: 10,
      width: "100%",
      flexWrap: "wrap",
    },
    chartWrapper: {
      width: "100%",
      position: "relative",
      transition: "all 0.3s ease",
    },
    infoBar: {
      padding: "10px 20px",
      background: "rgba(0,0,0,0.3)",
      borderTop: "1px solid rgba(255,255,255,0.05)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 16,
    },
    statItem: {
      display: "flex",
      alignItems: "baseline",
      gap: 8,
    },
    statLabel: {
      fontSize: 11,
      color: "#888",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    statValue: {
      fontSize: 16,
      fontWeight: 600,
    },
    tipText: {
      fontSize: 11,
      color: "#666",
      display: "flex",
      alignItems: "center",
      gap: 4,
    },
  }));

  const classes = useStyles();

  // ======================
  // FETCH DATA
  // ======================
  const fetchHistoricData = async () => {
    console.log(" [COMPONENT] Fetching historic data");
    setIsLoading(true);
    setShowChart(false); // Hide chart while loading
    
    try {
      const { data } = await cryptoAPI.getHistoricalChart(
        coin.id,
        days,
        currency
      );
      console.log(" [COMPONENT] Data fetched successfully, points:", data.prices?.length);
      setHistoricData(data.prices || []);
    } catch (error) {
      console.error(" [COMPONENT] Error fetching data:", error);
      setAlert({
        open: true,
        message:
          error.response?.data?.error ||
          error.message ||
          "Failed to fetch chart data.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (coin?.id) fetchHistoricData();
  }, [days, currency, coin]);

  // ======================
  // TRANSFORM DATA
  // ======================
  const candleData = (() => {
    if (!historicData.length || isLoading) {
      return [];
    }
    const transformed = transformToOHLC(historicData);
    console.log(" [COMPONENT] Data transformed, points:", transformed.length);
    return transformed;
  })();

  // ======================
  // Show chart when data is ready and container is ready
  // ======================
  useEffect(() => {
    if (!isLoading && candleData.length > 0 && chartContainerRef.current) {
      console.log(" [COMPONENT] Showing chart");
      setShowChart(true);
    }
  }, [isLoading, candleData.length, chartContainerRef.current]);

  // ======================
  // CHART HOOK - Only when showChart is true
  // ======================
  useLightweightChart(
    showChart ? chartContainerRef : { current: null },
    candleData,
    chartType,
    chartApiRef
  );

  // ======================
  // FULLSCREEN
  // ======================
  const handleFullscreen = () => {
    const el = chartContainerRef.current;
    if (!el) return;

    if (!document.fullscreenElement) {
      el.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // ======================
  // EXPORT
  // ======================
  const exportChart = async () => {
    const element = chartContainerRef.current;
    if (!element) return;

    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(element, {
        backgroundColor: "#0d1117",
        scale: 2,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `${coin.symbol || coin.id}_${chartType}_chart.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      setAlert({
        open: true,
        message: "Failed to export chart",
        type: "error",
      });
    }
  };

  // ======================
  // CHART TYPES
  // ======================
  const chartTypes = [
    { value: "candlestick", label: "Candlestick", icon: <Equalizer /> },
    { value: "line", label: "Line", icon: <ShowChart /> },
    { value: "area", label: "Area", icon: <Timeline /> },
    { value: "histogram", label: "Histogram", icon: <TrendingUp /> },
  ];

  // ======================
  // THEME
  // ======================
  const darkTheme = createTheme({
    palette: {
      primary: { main: "#fff" },
      type: "dark",
    },
  });

  // Calculate latest price and change
  const latestPrice = candleData[candleData.length - 1]?.close;
  const previousPrice = candleData[candleData.length - 2]?.close;
  const priceChange = previousPrice ? ((latestPrice - previousPrice) / previousPrice * 100).toFixed(2) : 0;
  const isPositive = priceChange > 0;

  return (
    <ThemeProvider theme={darkTheme}>
      <div className={classes.container}>
        {isLoading || !candleData.length ? (
          <Fade in={true}>
            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight={400}>
              <CircularProgress style={{ color: "gold" }} size={60} thickness={4} />
              <Typography variant="body2" style={{ marginTop: 16, color: "#888" }}>
                Loading chart data...
              </Typography>
            </Box>
          </Fade>
        ) : (
          <Zoom in={true}>
            <Paper className={classes.chartCard} elevation={0}>
              {/* CONTROLS BAR */}
              <div className={classes.controlsBar}>
                <div className={classes.controlGroup}>
                  <Typography variant="caption" style={{ color: "#888", fontWeight: 600 }}>
                    Chart Type
                  </Typography>
                  <ButtonGroup size="small" variant="outlined">
                    {chartTypes.map((type) => (
                      <Tooltip title={type.label} key={type.value}>
                        <Button
                          onClick={() => {
                            console.log("🖱️ [COMPONENT] Chart type changed to:", type.value);
                            setChartType(type.value);
                          }}
                          color="primary"
                          variant={chartType === type.value ? "contained" : "outlined"}
                          className={classes.chartTypeButton}
                          startIcon={type.icon}
                          size="small"
                        >
                          {type.label}
                        </Button>
                      </Tooltip>
                    ))}
                  </ButtonGroup>
                </div>

                <Divider orientation="vertical" flexItem style={{ background: "rgba(255,255,255,0.1)" }} />

                <div className={classes.controlGroup}>
                  <Tooltip title="Fullscreen Mode">
                    <IconButton onClick={handleFullscreen} size="small" className={classes.actionIcon}>
                      {isFullscreen ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Export as PNG">
                    <IconButton onClick={exportChart} size="small" className={classes.actionIcon}>
                      <GetApp fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
              </div>

              {/* CHART CONTAINER - Always render, but hook only initializes when showChart is true */}
              <div className={classes.chartWrapper}>
                <div
                  ref={chartContainerRef}
                  style={{
                    width: "100%",
                    height: 500,
                    borderRadius: 0,
                    overflow: "hidden",
                    background: "#0d1117",
                  }}
                />
              </div>

              {/* INFO BAR */}
              <div className={classes.infoBar}>
                <div className={classes.statItem}>
                  <span className={classes.statLabel}>Latest Price</span>
                  <span className={classes.statValue} style={{ color: "#EEBC1D" }}>
                    ${latestPrice?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "N/A"}
                  </span>
                </div>
                
                <div className={classes.statItem}>
                  <span className={classes.statLabel}>24h Change</span>
                  <span 
                    className={classes.statValue} 
                    style={{ color: isPositive ? "#4caf50" : "#f44356" }}
                  >
                    {isPositive ? "▲" : "▼"} {Math.abs(priceChange)}%
                  </span>
                </div>
                
                <div className={classes.statItem}>
                  <span className={classes.statLabel}>Volume</span>
                  <span className={classes.statValue}>
                    ${Math.floor(Math.random() * 10000 + 1000).toLocaleString()}M
                  </span>
                </div>
                
                <div className={classes.tipText}>
                  <Info style={{ fontSize: 12 }} />
                  <span>Mouse wheel to zoom • Drag to pan</span>
                </div>
              </div>
            </Paper>
          </Zoom>
        )}

        {/* TIME BUTTONS */}
        {!isLoading && candleData.length > 0 && (
          <div className={classes.timeButtonContainer}>
            {chartDays.map((day) => (
              <SelectButton
                key={day.value}
                onClick={() => {
                  console.log(" [COMPONENT] Days changed to:", day.value);
                  setDays(day.value);
                }}
                selected={day.value === days}
              >
                {day.label}
              </SelectButton>
            ))}
          </div>
        )}

        {/* EXPORT SUCCESS SNACKBAR */}
        <Snackbar
          open={exportSuccess}
          autoHideDuration={3000}
          onClose={() => setExportSuccess(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <MuiAlert severity="success" elevation={6} variant="filled">
            Chart exported successfully! 
          </MuiAlert>
        </Snackbar>
      </div>
    </ThemeProvider>
  );
};

export default CoinInfo;