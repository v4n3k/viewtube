'use client';

import clsx from 'clsx';
import { ComponentProps, useId } from 'react';
import { Show } from '..';
import { FieldLabel, type FieldCounter } from '../FieldLabel';
import styles from './TextField.module.css';

interface TextFieldProps extends ComponentProps<'input'> {
	label?: string;
	counter?: FieldCounter;
	errorMessage?: string;
}

export const TextField = ({
	className,
	ref,
	label,
	counter,
	type = 'text',
	errorMessage,
	...props
}: TextFieldProps) => {
	const generatedId = useId();
	const id = props.id ?? generatedId;

	return (
		<div className={styles.textField}>
			<FieldLabel
				htmlFor={id}
				label={label ?? (props.required ? props.placeholder : undefined)}
				required={props.required}
				counter={counter}
			/>

			<input
				className={clsx(
					styles.input,
					{ [styles.error]: errorMessage },
					className,
				)}
				ref={ref}
				id={id}
				type={type}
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
