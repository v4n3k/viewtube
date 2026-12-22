import { Button } from '@/shared/ui';
import { ComponentProps } from 'react';

type SignUpButtonProps = ComponentProps<typeof Button>;

export const SignUpButton = ({ ...props }: SignUpButtonProps) => {
	return (
		<Button type='submit' {...props}>
			Sign Up
		</Button>
	);
};
