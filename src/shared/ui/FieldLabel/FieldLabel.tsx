import styles from './FieldLabel.module.css';

export type FieldCounter = { current: number; max: number };

interface FieldLabelProps {
	htmlFor: string;
	label?: string;
	required?: boolean;
	counter?: FieldCounter;
}

export function RequiredMark() {
	return (
		<span aria-hidden='true' className={styles.required}>
			*
		</span>
	);
}

export function FieldLabel({
	htmlFor,
	label,
	required,
	counter,
}: FieldLabelProps) {
	if (!label && !counter) return null;

	return (
		<div className={styles.row}>
			{label && (
				<label htmlFor={htmlFor} className={styles.label}>
					{label}
					{required && <RequiredMark />}
				</label>
			)}
			{counter && (
				<span
					id={htmlFor + '-counter'}
					className={styles.counter}
					data-exceeded={counter.current > counter.max}
				>
					{counter.current}/{counter.max}
				</span>
			)}
		</div>
	);
}
