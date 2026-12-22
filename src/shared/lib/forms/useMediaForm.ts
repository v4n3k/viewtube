'use client';

import { useState, type FormEvent } from 'react';
import type { ZodType } from 'zod';

export function useMediaForm<T extends Record<string, string | File | null>>(
	initial: T,
	schema: ZodType<Record<string, string | File>>,
	submit: (form: FormData) => void,
	pending: boolean,
) {
	const [form, setForm] = useState(initial);
	const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
	function resetForm() {
		setForm(initial);
		setErrors({});
	}
	function update<K extends keyof T>(field: K, value: T[K]) {
		setForm(prev => ({ ...prev, [field]: value }));
		setErrors(prev => ({ ...prev, [field]: undefined }));
	}
	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (pending) return;
		const result = schema.safeParse(form);
		if (!result.success) {
			const issues: Partial<Record<keyof T, string>> = {};
			for (const issue of result.error.issues)
				issues[issue.path[0] as keyof T] ??= issue.message;
			setErrors(issues);
			return;
		}
		setErrors({});
		const body = new FormData();
		for (const [name, value] of Object.entries(result.data))
			body.append(name, value);
		submit(body);
	}
	return { form, errors, update, handleSubmit, resetForm };
}
