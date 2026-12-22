'use client';

import type { StatsDataPoint } from '@/shared/lib/useChartTimeRange/types';
import type { TimeRange } from '@/shared/lib/useChartTimeRange';
import { useThemeStore } from '@/shared/lib/theme';
import { Button } from '../Button';
import {
	CategoryScale,
	Chart,
	ChartOptions,
	Filler,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Title,
	Tooltip,
} from 'chart.js';
import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import styles from './TimeRangeChart.module.css';

Chart.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Filler,
	Title,
	Tooltip,
	Legend,
);

interface TimeRangeChartProps {
	title: string;
	historicalData: StatsDataPoint[];
	dataAgeDays: number;
	selectedRange: TimeRange;
	onRangeChange: (range: TimeRange) => void;
	nonNegativeY?: boolean;
	colors: { line: string; fill: string };
}

const TIME_RANGE_CONFIG: Record<TimeRange, { label: string; days?: number }> = {
	'24h': { label: '24 hours' },
	'7d': { label: '7 days', days: 7 },
	'30d': { label: '30 days', days: 30 },
	'90d': { label: '90 days', days: 90 },
	'All time': { label: 'All time' },
};

const getLabelFormat = (range: TimeRange): Intl.DateTimeFormatOptions => {
	return range === '24h'
		? { hour: '2-digit', minute: '2-digit' }
		: { year: 'numeric', month: 'short', day: 'numeric' };
};

const getCSSColor = (variable: string): string => {
	if (typeof window === 'undefined') return '';
	const value = getComputedStyle(document.documentElement)
		.getPropertyValue(variable)
		.trim();
	return value.startsWith('#') || value.startsWith('rgb') ? value : '';
};

export const TimeRangeChart = ({
	title,
	historicalData,
	selectedRange,
	onRangeChange,
	dataAgeDays,
	nonNegativeY = true,
	colors,
}: TimeRangeChartProps) => {
	useThemeStore(state => state.theme);
	const { line, fill } = colors;
	const chartColors = {
		line: getCSSColor(line),
		fill: getCSSColor(fill),
		grid: getCSSColor('--color-chart-grid'),
		text: getCSSColor('--color-chart-text'),
		title: getCSSColor('--color-chart-title'),
	};
	const availableRangeButtons = useMemo(() => {
		return Object.entries(TIME_RANGE_CONFIG)
			.filter(([, config]) => !config.days || dataAgeDays >= config.days)
			.map(([range, config]) => ({
				timeRange: range as TimeRange,
				label: config.label,
			}));
	}, [dataAgeDays]);

	const lineChartData = useMemo(() => {
		if (!historicalData?.length) {
			return { labels: [], datasets: [] };
		}

		const labelFormat = getLabelFormat(selectedRange);
		const labels = historicalData.map(d =>
			new Date(d.timestamp).toLocaleString('en-GB', {
				...labelFormat,
				timeZone: 'UTC',
			}),
		);

		return {
			labels,
			datasets: [
				{
					label: title,
					data: historicalData.map(d => d.value),
					borderColor: chartColors.line,
					backgroundColor: chartColors.fill,
					borderWidth: 3,
					pointRadius: 2,
					pointHoverRadius: 4,
					pointHoverBorderWidth: 4,
					fill: true,
					tension: 0.3,
				},
			],
		};
	}, [
		selectedRange,
		historicalData,
		title,
		chartColors.line,
		chartColors.fill,
	]);

	const options = useMemo<ChartOptions<'line'>>(
		() => ({
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					position: 'top',
					labels: {
						color: chartColors.text,
						font: { family: 'inherit' },
					},
				},
				title: {
					display: true,
					text: `${title} | UTC | Range: ${
						selectedRange === 'All time' ? 'All available' : selectedRange
					}`,
					color: chartColors.title,
					font: { size: 16, weight: 'bold', family: 'inherit' },
					padding: { top: 10, bottom: 20 },
				},
			},
			scales: {
				x: {
					grid: { color: chartColors.grid },
					ticks: {
						color: chartColors.text,
						font: { family: 'inherit' },
					},
				},
				y: {
					beginAtZero: nonNegativeY,
					ticks: {
						precision: 0,
						color: chartColors.text,
						font: { family: 'inherit' },
					},
					grid: { color: chartColors.grid },
				},
			},
		}),
		[
			title,
			selectedRange,
			nonNegativeY,
			chartColors.text,
			chartColors.grid,
			chartColors.title,
		],
	);

	return (
		<article className={styles.timeRangeChart}>
			<div className={styles.chartWrapper}>
				<Line options={options} data={lineChartData} />
			</div>
			<div className={styles.rangeButtons}>
				{availableRangeButtons.map(({ timeRange, label }) => (
					<Button
						key={timeRange}
						onClick={() => onRangeChange(timeRange)}
						variant={selectedRange === timeRange ? 'success' : 'primary'}
					>
						{label}
					</Button>
				))}
			</div>
		</article>
	);
};
