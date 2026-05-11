interface Props {
  className?: string;
  white?: boolean;
}

export const EspritLogo = ({ className = 'h-8', white = false }: Props) => {
  return (
    <img
      src="/logo.svg"
      alt="ESPRIT — École Supérieure Privée d'Ingénierie et de Technologies"
      className={className}
      onError={(e) => {
        // Fallback to text logo if SVG not found
        const el = e.currentTarget;
        el.style.display = 'none';
        const parent = el.parentElement;
        if (parent && !parent.querySelector('.esprit-text-logo')) {
          const div = document.createElement('div');
          div.className = `esprit-text-logo font-bold text-xl ${white ? 'text-white' : 'text-esprit-red'}`;
          div.innerHTML = 'esprit<span style="color:#F59E0B">▶</span>';
          parent.appendChild(div);
        }
      }}
    />
  );
};
