// The design is a single screen, so these links have no other pages to go to yet.
const LINKS = ['home', 'work', 'about', 'contact'];
const label = (id) => id[0].toUpperCase() + id.slice(1);

export default function Nav({ initials, theme, onTheme }) {
  return (
    <header className="nav">
      <style>{`.logo-img{object-fit:cover;background:#fff;padding:0;border:1px solid rgba(0,0,0,.12)}`}</style>
      <a className="brand" href="#home" aria-label="Portfolio, home">
        <img className="monogram logo-img" src="/logo.png" alt={initials} />
        <span className="brand-name">PORTFOLIO</span>
      </a>
      <nav className="pill links" aria-label="Main">
        {LINKS.map((id) => (
          <a key={id} href={`#${id}`} aria-current={id === 'home' ? 'page' : undefined}>{label(id)}</a>
        ))}
      </nav>
      <div className="appearance">
        <div className="pill themes" role="group" aria-label="Theme">
          {[['light', '☼'], ['dark', '☾']].map(([id, icon]) => (
            <button key={id} type="button" aria-label={`${label(id)} theme`} aria-pressed={theme === id} onClick={() => onTheme(id)}>
              {icon}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}