'use client';

import { VideoMetricType } from '@/entities/video/api';
import type { Video } from '@/entities/video/model';
import { useGetVideo } from '@/features/video/getVideo';
import { useGetVideoStats } from '@/features/video/getVideoStats';
import { HttpError } from '@/shared/api';
import { loadError } from '@/shared/lib/errors';
import { useChartTimeRange } from '@/shared/lib/useChartTimeRange';
import { ErrorState, TimeRangeChart } from '@/shared/ui';
import { useState } from 'react';

const titles = { like: 'Likes', dislike: 'Dislikes', view: 'Views' };

function MetricChart({
	video,
	metricType,
	now,
}: {
	video: Video;
	metricType: VideoMetricType;
	now: number;
}) {
	const { interval, selectedRange, setSelectedRange, age } = useChartTimeRange(
		video.createdAt,
		now,
	);

	const { data, isLoading, isError, isFetching, refetch } = useGetVideoStats({
		videoId: video.id,
		metricType,
		...interval,
	});

	if (isLoading) return <p>Loading {titles[metricType]}...</p>;

	if (isError || !data)
		return (
			<ErrorState
				message={loadError(titles[metricType].toLowerCase())}
				onRetry={() => refetch()}
				isRetrying={isFetching}
			/>
		);

	return (
		<TimeRangeChart
			title={titles[metricType]}
			historicalData={data}
			dataAgeDays={age}
			selectedRange={selectedRange}
			onRangeChange={setSelectedRange}
			colors={{
				line: '--color-chart-' + metricType,
				fill: '--color-chart-' + metricType + '-fill',
			}}
		/>
	);
}

export function VideoStatsChart({ videoId }: { videoId: number }) {
	const {
		data: video,
		isLoading,
		isFetching,
		error,
		refetch,
	} = useGetVideo(videoId);

	const [now] = useState(() => Date.now());

	if (isLoading) return <p>Loading statistics...</p>;

	if (!video) {
		if (error instanceof HttpError && error.status === 404)
			return <ErrorState message='Video not found.' />;
		return (
			<ErrorState
				message={loadError('video')}
				onRetry={() => refetch()}
				isRetrying={isFetching}
			/>
		);
	}

	return (['view', 'like', 'dislike'] as const).map(metricType => (
		<MetricChart
			key={metricType}
			video={video}
			metricType={metricType}
			now={now}
		/>
	));
}
