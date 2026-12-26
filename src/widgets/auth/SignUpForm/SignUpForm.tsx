'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { useSignIn } from '@/features/auth/signIn';
import {
	SignUpButton,
	SignUpCredentials,
	signUpSchema,
	useSignUp,
} from '@/features/auth/signUp';
import { ErrorState, FormContainer, FormFieldConfig, Link } from '@/shared/ui';

const initialFormState: SignUpCredentials = {
	login: '',
	email: '',
	password: '',
	passwordConfirmation: '',
};

const fields: FormFieldConfig<SignUpCredentials>[] = [
	{ key: 'login', label: 'Login', placeholder: 'Choose a login' },
	{
		key: 'email',
		label: 'Email',
		type: 'email',
		placeholder: 'Enter your email',
	},
	{
		key: 'password',
		label: 'Password',
		type: 'password',
		placeholder: 'Create a password',
	},
	{
		key: 'passwordConfirmation',
		label: 'Confirm Password',
		type: 'password',
		placeholder: 'Confirm your password',
	},
];

export const SignUpForm = () => {
	const signup = useSignUp();
	const login = useSignIn();
	const isPending = signup.isPending || login.isPending;
	function handleSubmit(input: SignUpCredentials) {
		signup.mutate(input, {
			onSuccess: () =>
				login.mutate({ login: input.login, password: input.password }),
		});
	}
	if (signup.isSuccess && login.isError)
		return (
			<section>
				<ErrorState message='Your account was created, but automatic sign-in failed.' />
				<Link href={PATH_GENERATORS.signIn()} transitionTypes={['sign-in']}>
					Sign in
				</Link>
			</section>
		);
	const actions = (
		<>
			<Link
				href={PATH_GENERATORS.signIn()}
				transitionTypes={['sign-in']}
				variant='text'
			>
				Already have an account?
			</Link>
			<SignUpButton isLoading={isPending} />
		</>
	);

	return (
		<FormContainer<SignUpCredentials>
			title='Sign Up'
			initialFormState={initialFormState}
			schema={signUpSchema}
			fields={fields}
			actions={actions}
			isPending={isPending}
			onSubmit={handleSubmit}
		/>
	);
};
