interface HeaderProps {
  showAdmin?: boolean;
  restaurantLogo?: string;
}

export function Header({ showAdmin, restaurantLogo }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 sm:py-4 flex items-center justify-between flex-wrap gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <img src="/casa_do_ludo.png" alt="Casa do Ludo" className="h-10 sm:h-12 flex-shrink-0" />
          {restaurantLogo && <img src={restaurantLogo} alt="Restaurant" className="h-10 sm:h-12 flex-shrink-0" />}
        </div>
        {showAdmin && (
          <a href="/admin" className="text-xs sm:text-sm text-gray-600 hover:text-[#EE2020] transition-colors whitespace-nowrap">
            Painel Admin
          </a>
        )}
      </div>
    </header>
  );
}
