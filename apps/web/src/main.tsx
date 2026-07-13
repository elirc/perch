import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> { override state = { failed: false }; static getDerivedStateFromError() { return { failed: true }; } override render() { return this.state.failed ? <main><section><h1>Perch needs a fresh start</h1><p role="alert">An unexpected interface error occurred. Your submitted data may still be saved.</p><button onClick={() => window.location.reload()}>Reload Perch</button></section></main> : this.props.children; } }

const queryClient = new QueryClient();
createRoot(document.getElementById("root")!).render(<StrictMode><QueryClientProvider client={queryClient}><AppErrorBoundary><App /></AppErrorBoundary></QueryClientProvider></StrictMode>);
