import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva('button', {
  variants: {
    variant: {
      primary: 'button-primary',
      secondary: 'button-secondary',
    },
  },
  defaultVariants: { variant: 'primary' },
});

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & {
  asChild?: boolean;
};

export function Button({ asChild, variant, className, ...props }: ButtonProps) {
  const Element = asChild ? Slot : 'button';
  return (
    <Element
      data-slot="button"
      data-variant={variant ?? 'primary'}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
