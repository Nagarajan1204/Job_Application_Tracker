import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

export function getChartThemeColors(theme) {
  const isDark = theme === 'dark';
  return {
    textColor: isDark ? '#cbd5e1' : '#475569',
    gridColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.22)',
    surfaceBorder: isDark ? '#111827' : '#ffffff',
    tooltipBg: isDark ? '#1e293b' : '#0f172a',
    tooltipText: '#f8fafc',
  };
}
