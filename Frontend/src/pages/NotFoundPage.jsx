import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import PageTransition from "../components/PageTransition";

export default function NotFoundPage() {
  return (
    <PageTransition className="container not-found-page">
      <div className="glass-card not-found-card">
        <span className="icon-chip large">
          <Compass size={28} />
        </span>
        <span className="section-eyebrow">404 &bull; ROUTE NOT FOUND</span>
        <h1>You stepped off the mapped pathway</h1>
        <p>
          The page you requested does not exist or may have moved. Head back to
          the main explorer to continue.
        </p>
        <div className="not-found-actions">
          <Link className="btn btn-primary" to="/">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <Link className="btn btn-secondary" to="/careers">
            Explore Careers
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
