import { useEffect } from "react";
import ScrollToTop from "./components/layout/ScrollToTop";
import StartupOverlay from "./components/layout/StartupOverlay";
import AppRouter from "./routes/AppRouter";
import { warmUpServer } from "./services/api";

export default function App() {
  useEffect(() => {
    warmUpServer();
  }, []);

  return (
    <>
      <ScrollToTop />
      <AppRouter />
      <StartupOverlay />
    </>
  );
}
