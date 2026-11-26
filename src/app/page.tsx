import { getDocuments } from "../lib/store";
import PortfolioShell from "../components/PortfolioShell";

// Revalidate every 60 s so new documents appear without a full redeploy
export const revalidate = 60;

export default async function HomePage() {
  const liveDocuments = await getDocuments();
  return <PortfolioShell liveDocuments={liveDocuments} />;
}
