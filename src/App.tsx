import { BrowserRouter } from "react-router";
import { Routes } from "./api/routes/routes";
import { InvoiceProvider } from "./utils/context/InvoiceContext";

function App() {
  return (
    <BrowserRouter>
      <InvoiceProvider>
        <Routes />
      </InvoiceProvider>
    </BrowserRouter>
  );
}

export default App;
