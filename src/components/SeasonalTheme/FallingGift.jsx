
import { useEffect, useState } from "react";

function FallingGift() {
  const [gift, setGift] = useState(null);
  const [messageOpen, setMessageOpen] = useState(false);

  useEffect(() => {
    const createGift = () => {
      setGift({
        id: Date.now(),
        left: 8 + Math.random() * 84,
        duration: 9 + Math.random() * 4,
      });
    };

    const firstGift = setTimeout(createGift, 3000);
    const giftInterval = setInterval(createGift, 15000);

    return () => {
      clearTimeout(firstGift);
      clearInterval(giftInterval);
    };
  }, []);

  const handleGiftClick = () => {
    setGift(null);
    setMessageOpen(true);
  };

  return (
    <>
      {gift && (
        <button
          key={gift.id}
          type="button"
          className="falling-gift"
          style={{
            left: `${gift.left}%`,
            animationDuration: `${gift.duration}s`,
          }}
          onClick={handleGiftClick}
          aria-label="Open Christmas gift"
          title="Click to open your Christmas gift!"
        >
          🎁
        </button>
      )}

      {messageOpen && (
        <div className="christmas-message-overlay">
          <div
            className="christmas-message"
            role="dialog"
            aria-modal="true"
            aria-labelledby="christmas-message-title"
          >
            <button
              type="button"
              className="christmas-message-close"
              onClick={() => setMessageOpen(false)}
              aria-label="Close message"
            >
              ×
            </button>

            <div className="christmas-message-gift">
              🎁
            </div>

            <h2 id="christmas-message-title">
              Merry Christmas!
            </h2>

            <p>
              A little Christmas surprise just for you!
            </p>

            <p>
              May your days be filled with happiness,
              love, laughter, and beautiful surprises.
            </p>

            <div className="christmas-message-decoration">
              ❄️ ✨ 🎄 ✨ ❄️
            </div>

            <button
              type="button"
              className="christmas-message-button"
              onClick={() => setMessageOpen(false)}
            >
              Thank You ❤️
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default FallingGift;
