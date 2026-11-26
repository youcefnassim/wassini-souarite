import { getDocuments, getSpeeches } from "../lib/store";
import PortfolioShell from "../components/PortfolioShell";

// Revalidate every 60 s so new documents/speeches appear without a full redeploy
export const revalidate = 60;

export default async function HomePage() {
  const [liveDocuments, liveSpeeches] = await Promise.all([
    getDocuments(),
    getSpeeches(),
  ]);

  return (
    <PortfolioShell
      liveDocuments={liveDocuments}
      liveSpeeches={liveSpeeches}
    />
  );
}
