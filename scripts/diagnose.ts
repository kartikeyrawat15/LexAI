import { diagnoseStore } from "../lib/vectorstore";

diagnoseStore().catch((err) => {
  console.error("Diagnose failed:", err);
  process.exit(1);
});
