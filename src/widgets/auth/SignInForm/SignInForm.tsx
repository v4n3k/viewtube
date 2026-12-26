'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { signInSchema } from '@/features/auth/signIn';
import { SignInCredentials, useSignIn } from '@/features/auth/signIn/model';
import { SignInButton } from '@/features/auth/signIn/ui';
import { FormContainer, FormFieldConfig, Link } from '@/shared/ui';

const initialCredentials: SignInCredentials = {
	login: '',
	password: '',
};

const fields: FormFieldConfig<SignInCredentials>[] = [
	{ key: 'login', placeholder: 'Login' },
	{ key: 'password', type: 'password', placeholder: 'Password' },
];

export const SignInForm = () => {
	const { mutate: handleSubmit, isPending } = useSignIn();
	const actions = (
		<>
			<Link
				href={PATH_GENERATORS.signUp()}
				transitionTypes={['sign-up']}
				variant='text'
			>
				Don&apos;t have an account?
			</Link>
			<SignInButton isLoading={isPending} />
		</>
	);

	return (
		<FormContainer<SignInCredentials>
			title='Sign In'
			initialFormState={initialCredentials}
			fields={fields}
			schema={signInSchema}
			onSubmit={handleSubmit}
			actions={actions}
			isPending={isPending}
		/>
	);
};
