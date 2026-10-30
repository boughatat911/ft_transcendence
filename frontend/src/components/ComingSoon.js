import { Rocket } from 'lucide-react';

export default function ComingSoon({ title, description }) {
  return (
    <div className="coming-soon-container">
      <div className="coming-soon-icon">
        <Rocket />
      </div>
      <h2>{title || 'Coming Soon'}</h2>
      <p>
        {description ||
          "We're working hard to bring you this feature. Stay tuned for updates!"}
      </p>
      <div className="coming-soon-badge">In Development</div>
    </div>
  );
}
