import clsx from 'clsx';
import { Button } from '../Button';
import styles from './ErrorState.module.css';

interface ErrorStateProps {
	message: string;
	onRetry?: () => void;
	isRetrying?: boolean;
	retryLabel?: string;
	role?: 'alert' | 'status';
	className?: string;
}

export function ErrorState({
	message,
	onRetry,
	isRetrying = false,
	retryLabel = 'Retry',
	role = 'alert',
	className,
}: ErrorStateProps) {
	return (
		<div role={role} className={clsx(styles.errorState, className)}>
			<p>{message}</p>
			{onRetry && (
				<Button
					type='button'
					background='transparent'
					aria-label={retryLabel}
					isLoading={isRetrying}
					onClick={onRetry}
				>
					{retryLabel}
				</Button>
			)}
		</div>
	);
}
