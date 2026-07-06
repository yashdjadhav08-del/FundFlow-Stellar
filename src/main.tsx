import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./style.css";
import { WalletProvider } from "./context/walletContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <WalletProvider>
      <App />
    </WalletProvider>
  </React.StrictMode>
);