import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import PageErrorBoundary from "@/components/PageErrorBoundary";
import { installDomMutationGuard } from "@/lib/dom-mutation-guard";

installDomMutationGuard();

createRoot(document.getElementById("root")!).render(
  <PageErrorBoundary>
    <App />
  </PageErrorBoundary>,
);
