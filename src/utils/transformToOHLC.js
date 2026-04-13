export const transformToOHLC = (data, interval = 10) => {
  const candles = [];

  for (let i = 0; i < data.length; i += interval) {
    const chunk = data.slice(i, i + interval);

    if (!chunk.length) continue;

    const open = chunk[0][1];
    const close = chunk[chunk.length - 1][1];

    const high = Math.max(...chunk.map(item => item[1]));
    const low = Math.min(...chunk.map(item => item[1]));

    const time = Math.floor(chunk[0][0] / 1000); // seconds

    candles.push({ time, open, high, low, close });
  }

  return candles;
};