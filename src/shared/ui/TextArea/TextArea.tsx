'use client';

import clsx from 'clsx';
import { ComponentProps, useId } from 'react';
import { Show } from '..';
import { FieldLabel, type FieldCounter } from '../FieldLabel';
import styles from './TextArea.module.css';

interface TextAreaProps extends ComponentProps<'textarea'> {
	label?: string;
	counter?: FieldCounter;
	errorMessage?: string;
}

export const TextArea = ({
	className,
	ref,
	label,
	counter,
	errorMessage,
	rows = 3,
	...props
}: TextAreaProps) => {
	const generatedId = useId();
	const id = props.id ?? generatedId;

	return (
		<div className={styles.textAreaContainer}>
			<FieldLabel
				htmlFor={id}
				label={label ?? (props.required ? props.placeholder : undefined)}
				required={props.required}
				counter={counter}
			/>

			<textarea
				className={clsx(
					styles.textArea,
					{ [styles.error]: errorMessage },
					className,
				)}
				ref={ref}
				id={id}
				rows={rows}
				{...props}
				aria-describedby={
					clsx(props['aria-describedby'], counter && id + '-counter') ||
					undefined
				}
			/>

			<Show when={errorMessage}>
				<p className={styles.errorMessage}>{errorMessage}</p>
			</Show>
		</div>
	);
};
