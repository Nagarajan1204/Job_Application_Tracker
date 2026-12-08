import { Bar } from 'react-chartjs-2';
import { BarChart2 } from 'lucide-react';
import '../utils/chartSetup';
import { getChartThemeColors } from '../utils/chartSetup';
import { calculateMonthlyApplications } from '../utils/calculations';
import { formatShortMonthLabel } from '../utils/dateUtils';
import { useApplications } from '../hooks/useApplications';
import EmptyState from './EmptyState';

export default function ActivityChart({
  applications,
  title = 'Monthly Application Activity',
  subtitle = 'Applications submitted over the past 6 months',
}) {
  const { theme } = useApplications();
  const colors = getChartThemeColors(theme);
  const series = calculateMonthlyApplications(applications, 6);
  const hasData = series.some((item) => item.count > 0);

  const data = {
    labels: series.map((item) => formatShortMonthLabel(item.monthKey)),
    datasets: [
      {
        label: 'Applications',
        data: series.map((item) => item.count),
        backgroundColor:
          theme === 'dark' ? 'rgba(59, 130, 246, 0.85)' : 'rgba(37, 99, 235, 0.85)',
        borderRadius: 8,
        maxBarThickness: 44,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.tooltipBg,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: colors.textColor },
      },
      y: {
        beginAtZero: true,
        grid: { color: colors.gridColor },
        ticks: {
          color: colors.textColor,
          stepSize: 1,
          precision: 0,
        },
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
          <Bar data={data} options={options} />
        </div>
      ) : (
        <EmptyState
          icon={BarChart2}
          title="No monthly activity yet"
          description="Submitted applications from the past 6 months will appear here."
        />
      )}
    </section>
  );
}
