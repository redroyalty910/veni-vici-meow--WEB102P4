import { useState } from 'react';
import './App.css';

const API_KEY = import.meta.env.VITE_CAT_API_KEY;

function App() {
  const [cat, setCat] = useState(null);
  const [banList, setBanList] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getTemperaments = (temperamentString) => {
    if (!temperamentString) return [];
    return temperamentString.split(',').map((trait) => trait.trim());
  };

  const isCatBanned = (catItem) => {
    const valuesToCheck = [
      catItem.name,
      catItem.origin,
      catItem.lifeSpan,
      ...catItem.temperaments,
    ];

    return valuesToCheck.some((value) => banList.includes(value));
  };

  const fetchRandomCat = async () => {
    setLoading(true);
    setError('');

    try {
      let validCat = null;
      let attempts = 0;

      while (!validCat && attempts < 20) {
        const response = await fetch(
          'https://api.thecatapi.com/v1/images/search?has_breeds=1&limit=1',
          {
            headers: API_KEY
              ? {
                  'x-api-key': API_KEY,
                }
              : {},
          }
        );

        const data = await response.json();
        const result = data[0];

        if (result && result.breeds && result.breeds.length > 0) {
          const breed = result.breeds[0];

          const catItem = {
            id: result.id,
            image: result.url,
            name: breed.name || 'Unknown Breed',
            origin: breed.origin || 'Unknown Origin',
            lifeSpan: breed.life_span || 'Unknown',
            temperaments: getTemperaments(breed.temperament),
            description: breed.description || 'No description available.',
          };

          if (!isCatBanned(catItem)) {
            validCat = catItem;
          }
        }

        attempts++;
      }

      if (!validCat) {
        setError('Could not find a cat outside your ban list, uh, meow.');
        return;
      }

      setCat(validCat);
      setHistory((previousHistory) => [validCat, ...previousHistory]);
    } catch (err) {
      console.error(err);
      setError('Something went seriously wrong, meow.');
    } finally {
      setLoading(false);
    }
  };

  const addToBanList = (value) => {
    if (!value || banList.includes(value)) return;
    setBanList((previousBanList) => [...previousBanList, value]);
  };

  const removeFromBanList = (value) => {
    setBanList((previousBanList) =>
      previousBanList.filter((item) => item !== value)
    );
  };

  return (
    <div className="app">
      <header>
        <p className="eyebrow">Veni Vici!</p>
        <h1>Cat Discovery, Meow</h1>
        <p className="intro">
          Click the discover button to meet a random cat breed, meow... Click any attribute to ban it
          from future results... meow.
        </p>
      </header>

      <main className="main-layout">
        <section className="card-section">
          <button className="discover-button" onClick={fetchRandomCat}>
            {loading ? 'Searching...meow...' : 'Discover...meow!'}
          </button>

          {error && <p className="error">{error}</p>}

          {cat && (
            <div className="cat-card">
              <img src={cat.image} alt={cat.name} className="cat-image" />

              <h2>{cat.name}</h2>

              <div className="attributes">
                <button onClick={() => addToBanList(cat.name)}>
                  Breed: {cat.name}
                </button>

                <button onClick={() => addToBanList(cat.origin)}>
                  Origin: {cat.origin}
                </button>

                <button onClick={() => addToBanList(cat.lifeSpan)}>
                  Life Span: {cat.lifeSpan} years
                </button>
              </div>

              <div className="temperament-list">
                <h3>Temperament</h3>
                <div className="tag-row">
                  {cat.temperaments.map((trait) => (
                    <button key={trait} onClick={() => addToBanList(trait)}>
                      {trait}
                    </button>
                  ))}
                </div>
              </div>

              <p className="description">{cat.description}</p>
            </div>
          )}

          {!cat && !loading && (
            <p className="empty-message">
              No cat discovered yet, meow. Hit the button to begin and see meow.
            </p>
          )}
        </section>

        <aside className="side-panel">
          <section className="ban-list">
            <h2>Ban List, meow</h2>

            {banList.length === 0 ? (
              <p>No banned attributes yet, meow.</p>
            ) : (
              <div className="tag-row">
                {banList.map((item) => (
                  <button key={item} onClick={() => removeFromBanList(item)}>
                    {item} ✕
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="history">
            <h2>History, meow</h2>

            {history.length === 0 ? (
              <p>No cats viewed yet, ahem, meow.</p>
            ) : (
              <div className="history-list">
                {history.map((item, index) => (
                  <div className="history-item" key={`${item.id}-${index}`}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.origin}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </main>
    </div>
  );
}

export default App;