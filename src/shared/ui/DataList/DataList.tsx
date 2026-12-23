import { loadError } from '@/shared/lib/errors';
import clsx from 'clsx';
import { Fragment, ReactNode } from 'react';
import { CircularLoader } from '../CircularLoader';
import { ErrorState } from '../ErrorState';
import { Show } from '../helpers';
import styles from './DataList.module.css';

type Identifiable = {
	id: string | number;
};

export interface DataListProps<T extends Identifiable> {
	title?: string;
	items: T[] | undefined;
	isLoading?: boolean;
	isError?: boolean;
	error?: Error | null;
	onRetry?: () => void;
	isRetrying?: boolean;
	layout?: 'grid' | 'verticalList';
	gap?: 'lg' | 'xl';
	renderItem: (item: T) => ReactNode;

	dataName?: 'items' | 'videos' | 'channels';
	emptyMessage?: string;
}

export const DataList = <T extends Identifiable>({
	title,
	items,
	isLoading,
	isError,
	error,
	onRetry,
	isRetrying,
	layout = 'grid',
	gap = 'lg',
	renderItem,
	dataName = 'items',
	emptyMessage,
}: DataListProps<T>) => {
	const displayEmptyMessage = emptyMessage ?? `No ${dataName} found`;

	const isEmpty = !isLoading && !isError && !items?.length;

	return (
		<section className={styles.dataListSection}>
			<Show when={title}>
				<h2 className={styles.title}>{title}</h2>
			</Show>

			<Show when={isLoading}>
				<CircularLoader paddingY='60px' />
			</Show>

			<Show when={isEmpty}>
				<span className={styles.emptyMessage}>{displayEmptyMessage}</span>
			</Show>

			<Show when={items?.length}>
				<ul className={clsx(styles.list, styles[layout], styles[`gap-${gap}`])}>
					{items?.map(item => (
						<Fragment key={item.id}>{renderItem(item)}</Fragment>
					))}
				</ul>
			</Show>

			{isError && (
				<ErrorState
					message={loadError(dataName, error)}
					onRetry={onRetry}
					isRetrying={isRetrying}
				/>
			)}
		</section>
	);
};
