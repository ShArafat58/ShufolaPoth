import { useEffect } from "react";
import StartupOverlay from "./components/layout/StartupOverlay";
import AppRouter from "./routes/AppRouter";
import { warmUpServer } from "./services/api";

export default function App() {
  useEffect(() => {
    warmUpServer();
  }, []);

  return (
    <>
      <AppRouter />
      <StartupOverlay />
    </>
  );
}