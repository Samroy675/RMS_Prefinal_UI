import React, { useState, useEffect, CSSProperties } from "react";

const slides = [
  {
    image: "/Images/HomepageImage.jpg",
    text: "Join our dynamic team and unlock your potential with exiting career opportunities tailored to your growth and success",
  },
  {
    image: "/Images/laptop.png",
    text: "We value innovation,collaboration,and dedication,fostering a work environment where every individual can thrive",
  },
  {
    image: "/Images/image1.jpg",
     text: "Explore a variety of roles across differnt domains and take the next step in your professional journey with us",
  },
];

const Slideshow: React.FC = () => {
  const [current, setCurrent] = useState<number>(0);
  const [loadedIndexes, setLoadedIndexes] = useState<number[]>([]);
  const [initialShowComplete, setInitialShowComplete] = useState(false);

  // Initially sequentially fade in all three images (in loadedIndexes) with 1s gap each
  useEffect(() => {
    let timers: NodeJS.Timeout[] = [];
    slides.forEach((_, index) => {
      timers.push(
        setTimeout(() => {
          setLoadedIndexes((prev) => [...prev, index]);
          if (index === slides.length - 1) {
            // After last image fades in, mark initial show complete after 1s delay
            setTimeout(() => setInitialShowComplete(true), 1000);
          }
        }, index * 1000)
      );
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  // Auto advance slides only after initial show completed
  useEffect(() => {
    if (!initialShowComplete) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 3000);
    return () => clearInterval(interval);
  }, [initialShowComplete]);

  const nextSlide = (): void => {
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = (): void => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const styles: { [key: string]: CSSProperties } = {
    slideshow: {
      position: "relative",
      width: "100%",
      height: "600px",
      margin: "20px auto",
      overflow: "hidden",
      backgroundColor: "#000", // background in case images don't cover
    },
    slide: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      opacity: 0,
      transition: "opacity 1s ease-in-out",
      display: "block",
    },
    slideVisible: {
      opacity: 1,
      zIndex: 2,
    },
    textOverlay: {
      position: "absolute",
      bottom: "20px",
      left: "20px",
      color: "white",
      fontSize: "1.5rem",
      textShadow: "0 0 5px rgba(0,0,0,0.7)",
      zIndex: 3,
    },
    nav: {
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      background: "rgba(0,0,0,0.4)",
      color: "white",
      border: "none",
      fontSize: "2rem",
      cursor: "pointer",
      padding: "0 10px",
      userSelect: "none",
      zIndex: 4,
    },
    leftBtn: {
      left: "10px",
    },
    rightBtn: {
      right: "10px",
    },
  };

  return (
    <div style={styles.slideshow}>
      {slides.map((slide, index) => {
        // Determine visibility and opacity
        // During initial fade in, show all images that have loaded
        // After initial show, show only current slide
        const isVisible = initialShowComplete
          ? index === current
          : loadedIndexes.includes(index);

        return (
          <div
            key={index}
            style={{
              ...styles.slide,
              ...(isVisible ? styles.slideVisible : {}),
              zIndex: index === current ? 5 : 1,
            }}
          >
            <img
              src={slide.image}
              alt={`Slide ${index + 1}`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {isVisible && (
              <div style={styles.textOverlay}>{slide.text}</div>
            )}
          </div>
        );
      })}
      <button
        style={{ ...styles.nav, ...styles.leftBtn }}
        onClick={prevSlide}
        aria-label="Previous Slide"
      >
        &#10094;
      </button>
      <button
        style={{ ...styles.nav, ...styles.rightBtn }}
        onClick={nextSlide}
        aria-label="Next Slide"
      >
        &#10095;
      </button>
    </div>
  );
};

export default Slideshow;