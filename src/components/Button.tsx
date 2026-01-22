interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}

export function Button({ children, onClick, variant = 'primary', type = 'button', disabled, className = '' }: ButtonProps) {
  const baseClass = 'px-3 sm:px-4 py-3 sm:py-2 rounded-lg font-medium transition-all min-h-12 sm:min-h-auto active:scale-95';
  const variants = {
    primary: 'bg-[#EE2020] text-white hover:bg-[#cc1b1b]',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClass} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
}
