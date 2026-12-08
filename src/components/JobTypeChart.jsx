import { Doughnut } from 'react-chartjs-2';
import { Briefcase } from 'lucide-react';
import '../utils/chartSetup';
import { getChartThemeColors } from '../utils/chartSetup';
import { calculateJobTypeBreakdown } from '../utils/calculations';
import { useApplications } from '../hooks/useApplications';
import EmptyState from './EmptyState';

export default function JobTypeChart({ applications }) {
  const { theme } = useApplications();
  const colors = getChartThemeColors(theme);
  const breakdown = calculateJobTypeBreakdown(applications);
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
    cutout: '58%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: colors.textColor,
          padding: 14,
          usePointStyle: true,
          pointStyle: 'circle',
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
          <h2 className="card-title">Applications by Job Type</h2>
          <p className="card-subtitle">Breakdown across Full-time, Internship, Part-time, and Contract</p>
        </div>
      </div>

      {hasData ? (
        <div className="chart-container">
          <Doughnut data={data} options={options} />
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No job type data yet"
          description="Add job applications to compare roles by employment type."
        />
      )}
    </section>
  );
}
