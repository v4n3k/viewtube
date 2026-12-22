import { Button } from '@/shared/ui';

export const SignInButton = ({ isLoading }: { isLoading: boolean }) => {
	return (
		<Button type='submit' isLoading={isLoading}>
			Sign In
		</Button>
	);
};
