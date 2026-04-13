import CoinInfo from "./components/CoinInfo";

function App() {
  const fakeCoin = {
    id: "bitcoin",
  };

  return (
    <div>
      <CoinInfo coin={fakeCoin} />
    </div>
  );
}

export default App;