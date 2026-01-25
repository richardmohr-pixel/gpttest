interface StatItem {
  label: string;
  value: string | number;
}

interface StatGridProps {
  items: StatItem[];
}

const StatGrid = ({ items }: StatGridProps) => {
  return (
    <div className="stat-grid">
      {items.map((item) => (
        <div key={item.label} className="stat-card">
          <span className="stat-label">{item.label}</span>
          <span className="stat-value">{item.value}</span>
        </div>
      ))}
    </div>
  );
};

export default StatGrid;
