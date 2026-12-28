import SearchBar from '../items/SearchBar.jsx';
import heroShelf from '../../assets/images/hero-shelf.svg';

export default function HeroSection({ search, onSearchChange }) {
  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__text">
          <h1>
            Lost it on campus?
            <br />
            Someone may have it.
          </h1>
          <p>Search what students have handed in, or report what you lost so the finder can reach you.</p>
          <SearchBar value={search} onChange={onSearchChange} />
        </div>
        <img className="hero__art" src={heroShelf} alt="An umbrella, a backpack and a water bottle on a shelf" />
      </div>
    </section>
  );
}
