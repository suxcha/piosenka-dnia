
const songs = [
    {
        title: "The Night We Met",
        artist: "Lord Huron",
        description: "Dzisiaj pasuje Ci trochę nostalgii i spokojnego wieczoru. Niektóre wspomnienia mają własną melodię."
    },
    {
        title: "A Sky Full of Stars",
        artist: "Coldplay",
        description: "Masz dziś energię do podbijania świata. Nawet zwykły dzień może być wyjątkowy!"
    },
    {
        title: "Until I Found You",
        artist: "Stephen Sanchez",
        description: "Dzisiaj jesteś romantyczną duszą. Trochę marzeń, trochę wzruszeń i dużo ciepła."
    },
    {
        title: "Dni, których jeszcze nie znamy",
        artist: "Marek Grechuta",
        description: "Przed Tobą jeszcze mnóstwo pięknych rzeczy. Nie wszystko musi być zaplanowane."
    },
    {
        title: "Sweet Disposition",
        artist: "The Temper Trap",
        description: "Dzisiaj łapiesz chwilę. Nie myśl za dużo, po prostu ciesz się tym, co jest."
    },
    {
        title: "Golden Hour",
        artist: "JVKE",
        description: "Masz dziś w sobie coś wyjątkowego. Zatrzymaj się na moment i doceń małe rzeczy."
    },
    {
        title: "Niebo było różowe",
        artist: "Kwiat Jabłoni",
        description: "Trochę marzycielski dzień. Pozwól sobie odpłynąć myślami."
    },
    {
        title: "Everybody Wants To Rule The World",
        artist: "Tears for Fears",
        description: "Dzisiaj nic Cię nie zatrzyma. Włącz muzykę i rób swoje!"
    },
    {
        title: "I Wanna Be Yours",
        artist: "Arctic Monkeys",
        description: "Trochę tajemniczości, trochę romantyzmu. Dzisiaj taki właśnie jest Twój klimat."
    },
    {
        title: "Nie ma fal",
        artist: "Dawid Podsiadło",
        description: "Czasem nie trzeba niczego udowadniać. Wystarczy być sobą."
    },
    {
        title: "Riptide",
        artist: "Vance Joy",
        description: "Dzisiaj przyda Ci się odrobina spontaniczności. Niech poniesie Cię dzień!"
    },
    {
        title: "Flowers",
        artist: "Miley Cyrus",
        description: "Dzisiaj przypominasz sobie, że najważniejsza relacja to ta z samą sobą."
    }
];

// DATA I DZIEŃ TYGODNIA

const today = new Date();

const dateKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

const dateText = new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(today);

const dateElement = document.getElementById("today-date");

dateElement.textContent =
    dateText.charAt(0).toUpperCase() + dateText.slice(1);


// WYBÓR PIOSENKI NA DANY DZIEŃ

function getDailySongIndex() {
    const dayNumber = Math.floor(
        Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ) / 86400000
    );

    return dayNumber % songs.length;
}


// ZAPISYWANIE PIOSENKI

const storageKey = "piosenka-dnia-" + dateKey;

function getSavedSongIndex() {
    const saved = localStorage.getItem(storageKey);

    if (saved !== null) {
        const index = Number(saved);

        if (
            Number.isInteger(index) &&
            index >= 0 &&
            index < songs.length
        ) {
            return index;
        }
    }

    const dailyIndex = getDailySongIndex();

    localStorage.setItem(storageKey, String(dailyIndex));

    return dailyIndex;
}

let currentIndex = getSavedSongIndex();


// WYŚWIETLANIE PIOSENKI

async function showSong(index) {
    const song = songs[index];

    document.getElementById("song-title").textContent = song.title;
    document.getElementById("song-artist").textContent = song.artist;
    document.getElementById("song-description").textContent = song.description;

    const spotifyLink = document.getElementById("spotify-link");

    spotifyLink.href =
        "https://open.spotify.com/search/" +
        encodeURIComponent(song.artist + " " + song.title);

    const cover = document.getElementById("album-cover");
    const note = document.getElementById("cover-note");

    cover.style.display = "none";
    note.style.display = "block";

    cover.alt = "Okładka albumu: " + song.title;

    try {
        const query = encodeURIComponent(song.title + " " + song.artist);

        const response = await fetch(
            `https://itunes.apple.com/search?term=${query}&entity=song&limit=10&country=pl`
        );

        if (!response.ok) {
            throw new Error("Nie udało się pobrać okładki.");
        }

        const data = await response.json();

        const result = data.results.find(item =>
            item.trackName?.toLowerCase() === song.title.toLowerCase() &&
            item.artistName?.toLowerCase() === song.artist.toLowerCase()
        ) || data.results[0];

        // Sprawdź, czy w międzyczasie nie wybrano innej piosenki
        if (currentIndex !== index) {
            return;
        }

        if (result && result.artworkUrl100) {
            cover.src = result.artworkUrl100.replace(
                "100x100bb",
                "600x600bb"
            );

            cover.style.display = "block";
            note.style.display = "none";
        }

    } catch (error) {
        console.log("Nie udało się pobrać okładki:", error);
    }

    document.getElementById("discover-button").textContent =
        "ODKRYJ INNĄ PIOSENKĘ";
}


// LOSOWANIE INNEJ PIOSENKI

document.getElementById("discover-button").addEventListener("click", () => {

    let newIndex;

    do {
        newIndex = Math.floor(Math.random() * songs.length);
    } while (newIndex === currentIndex);

    currentIndex = newIndex;

    // Zapamiętaj wybraną piosenkę na dzisiaj
    localStorage.setItem(storageKey, String(currentIndex));

    showSong(currentIndex);
});


// URUCHOMIENIE STRONY

showSong(currentIndex);
