import { Doughnut } from 'react-chartjs-2';
import { PieChart } from 'lucide-react';
import '../utils/chartSetup';
import { getChartThemeColors } from '../utils/chartSetup';
import { calculateStatusBreakdown } from '../utils/calculations';
import { useApplications } from '../hooks/useApplications';
import EmptyState from './EmptyState';

export default function StatusChart({
  applications,
  title = 'Applications by Status',
  subtitle = 'Current distribution across hiring stages',
}) {
  const { theme } = useApplications();
  const colors = getChartThemeColors(theme);
  const breakdown = calculateStatusBreakdown(applications);
  const hasData = breakdown.items.length > 0;

  const data = {
    labels: breakdown.labels,
    datasets: [
      {
        data: breakdown.counts,
        backgroundColor: breakdown.colors,
        borderColor: colors.surfaceBorder,
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: colors.textColor,
          padding: 14,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: colors.tooltipBg,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        padding: 10,
      },
    },
  };

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      </div>

      {hasData ? (
        <div className="chart-container">
          <Doughnut data={data} options={options} />
        </div>
      ) : (
        <EmptyState
          icon={PieChart}
          title="No status data yet"
          description="Add job applications to visualize your progress across statuses."
        />
      )}
    </section>
  );
}
