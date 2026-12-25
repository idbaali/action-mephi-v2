import React, { useState, useEffect } from "react";

const images = [
    "/images/carousel-1.jpg",
    "/images/carousel-2.jpg"
];

export default function Carousel() {

    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {

        if (paused) return;

        const timer = setInterval(() => {
            setCurrent(prev => (prev + 1) % images.length);
        }, 5000);

        return () => clearInterval(timer);

    }, [paused]);

    function next() {
        setCurrent(prev => (prev + 1) % images.length);
    }

    function previous() {
        setCurrent(prev =>
            (prev - 1 + images.length) % images.length
        );
    }

    return (
        <div className="home-carousel"
             aria-label="Carrousel d’accueil">

            {images.map((image, index) => (
                <div
                    key={image}
                    className={`carousel-slide ${
                        index === current ? "active" : ""
                    }`}
                    style={{
                        backgroundImage: `url("${image}")`
                    }}
                />
            ))}

            <button
                type="button"
                className="carousel-prev"
                onClick={previous}
                aria-label="Photo précédente"
            >
                ❮
            </button>

            <button
                type="button"
                className="carousel-next"
                onClick={next}
                aria-label="Photo suivante"
            >
                ❯
            </button>

            <div className="carousel-dots">
                {images.map((_, index) => (
                    <button
                        type="button"
                        key={index}
                        className={index === current ? "active" : ""}
                        onClick={() => setCurrent(index)}
                        aria-label={`Afficher la photo ${index + 1}`}
                        aria-pressed={index === current}
                    />
                ))}

                <button
                    type="button"
                    className="carousel-pause"
                    onClick={() => setPaused(!paused)}
                    aria-label={paused ? "Reprendre" : "Mettre en pause"}
                >
                    {paused ? "▶" : "Ⅱ"}
                </button>
            </div>

        </div>
    );
}